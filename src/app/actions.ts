"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  getSession,
  hashPassword,
  requireAdmin,
  verifyLogin,
} from "@/lib/auth";
import { getSettings } from "@/lib/queries";
import { computeShipping } from "@/lib/pricing";
import { randomCode } from "@/lib/utils";

type Result<T = unknown> = ({ ok: true } & T) | { ok: false; error: string };

/* ------------------------------ Auth ------------------------------ */

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export async function registerAction(input: unknown): Promise<Result> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const email = parsed.data.email.toLowerCase();
  if (await db.user.findUnique({ where: { email } })) return { ok: false, error: "exists" };
  const user = await db.user.create({
    data: { name: parsed.data.name, email, passwordHash: await hashPassword(parsed.data.password) },
  });
  await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  return { ok: true };
}

export async function loginAction(input: unknown): Promise<Result> {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const user = await verifyLogin(parsed.data.email, parsed.data.password);
  if (!user) return { ok: false, error: "invalid" };
  await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
  return { ok: true };
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
}

/* ------------------------------ Orders ------------------------------ */

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        variantId: z.string().nullable(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1),
  customerName: z.string().min(2).max(100),
  phone: z.string().min(6).max(30),
  email: z.string().email().optional().or(z.literal("")),
  country: z.string().min(2).max(60),
  city: z.string().min(2).max(60),
  address: z.string().min(5).max(300),
  notes: z.string().max(500).optional(),
  paymentMethod: z.literal("COD"), // MVP: only cash on delivery
});

export async function placeOrderAction(input: unknown): Promise<Result<{ number: string }>> {
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const data = parsed.data;
  const session = await getSession();
  const settings = await getSettings();

  try {
    const order = await db.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: data.items.map((i) => i.productId) }, isActive: true },
        include: { variants: true },
      });

      let subtotal = 0;
      let allFree = true;
      let pointsEarned = 0;
      const lines = data.items.map((item) => {
        const p = products.find((x) => x.id === item.productId);
        if (!p) throw new Error("product_missing");
        const variant = item.variantId ? p.variants.find((v) => v.id === item.variantId) : undefined;
        if (item.variantId && !variant) throw new Error("variant_missing");
        const available = variant ? variant.stock : p.stock;
        if (available < item.quantity) throw new Error("out_of_stock");
        const unit = Number(variant?.priceUsd ?? p.priceUsd);
        subtotal += unit * item.quantity;
        allFree = allFree && p.freeShipping;
        pointsEarned += p.pointsReward * item.quantity;
        return { p, variant, unit, quantity: item.quantity };
      });

      const shipping = computeShipping(subtotal, allFree, settings);
      const total = subtotal + shipping;
      const number = randomCode("DT", 8);

      const created = await tx.order.create({
        data: {
          number,
          userId: session?.id,
          paymentMethod: "COD",
          subtotalUsd: subtotal,
          shippingUsd: shipping,
          totalUsd: total,
          pointsEarned,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email || null,
          country: data.country,
          city: data.city,
          address: data.address,
          notes: data.notes || null,
          items: {
            create: lines.map((l) => ({
              productId: l.p.id,
              variantId: l.variant?.id ?? null,
              titleAr: l.p.titleAr,
              titleEn: l.p.titleEn,
              image: l.p.images[0] ?? null,
              color: l.variant?.color ?? null,
              size: l.variant?.size ?? null,
              priceUsd: l.unit,
              quantity: l.quantity,
            })),
          },
        },
      });

      // Stock + sold counters
      for (const l of lines) {
        await tx.product.update({
          where: { id: l.p.id },
          data: { stock: { decrement: l.quantity }, soldCount: { increment: l.quantity } },
        });
        if (l.variant) {
          await tx.productVariant.update({
            where: { id: l.variant.id },
            data: { stock: { decrement: l.quantity } },
          });
        }
      }

      // Points are credited when the order is completed (see updateOrderStatusAction).
      return created;
    });

    revalidatePath("/[locale]/admin", "layout");
    return { ok: true, number: order.number };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    return { ok: false, error: msg };
  }
}

/* ------------------------------ Services ------------------------------ */

const serviceSchema = z.object({
  type: z.enum(["EDUCATION", "TRADING", "LOGISTICS", "MARKETING"]),
  name: z.string().min(2).max(100),
  phone: z.string().min(6).max(30),
  email: z.string().email().optional().or(z.literal("")),
  details: z.string().min(5).max(3000),
});

export async function submitServiceRequestAction(input: unknown): Promise<Result<{ code: string }>> {
  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const session = await getSession();
  const code = randomCode("SRV", 8);
  await db.serviceRequest.create({
    data: { ...parsed.data, email: parsed.data.email || null, code, userId: session?.id },
  });
  revalidatePath("/[locale]/admin/services", "page");
  return { ok: true, code };
}

export async function trackServiceAction(code: string): Promise<Result<{ status: string; type: string }>> {
  const row = await db.serviceRequest.findUnique({ where: { code: code.trim().toUpperCase() } });
  if (!row) return { ok: false, error: "not_found" };
  return { ok: true, status: row.status, type: row.type };
}

/* ------------------------------ Admin ------------------------------ */

const productSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  titleAr: z.string().min(2),
  titleEn: z.string().min(2),
  descriptionAr: z.string().default(""),
  descriptionEn: z.string().default(""),
  priceUsd: z.coerce.number().positive(),
  compareAtUsd: z.coerce.number().positive().optional().or(z.literal("").transform(() => undefined)),
  stock: z.coerce.number().int().min(0),
  categoryId: z.string().min(1),
  images: z.string().default(""),
  colors: z.string().default(""),
  sizes: z.string().default(""),
  freeShipping: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

const splitList = (s: string, sep: RegExp) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);

export async function saveProductAction(input: unknown): Promise<Result<{ id: string }>> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" };
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;
  const images = splitList(d.images, /\r?\n/).slice(0, 10);
  const colors = splitList(d.colors, /[,،]/);
  const sizes = splitList(d.sizes, /[,،]/);

  const data = {
    slug: d.slug,
    titleAr: d.titleAr,
    titleEn: d.titleEn,
    descriptionAr: d.descriptionAr,
    descriptionEn: d.descriptionEn,
    priceUsd: d.priceUsd,
    compareAtUsd: d.compareAtUsd ?? null,
    stock: d.stock,
    categoryId: d.categoryId,
    images,
    freeShipping: d.freeShipping,
    isFeatured: d.isFeatured,
    isActive: d.isActive,
    pointsReward: Math.round(d.priceUsd),
  };

  try {
    let id = d.id;
    if (id) {
      await db.product.update({ where: { id }, data });
    } else {
      const created = await db.product.create({ data });
      id = created.id;
    }

    // Rebuild variants from colors x sizes (simple MVP approach)
    if (colors.length || sizes.length) {
      await db.productVariant.deleteMany({ where: { productId: id } });
      const cs = colors.length ? colors : [null];
      const ss = sizes.length ? sizes : [null];
      const per = Math.max(1, Math.floor(d.stock / (cs.length * ss.length)));
      await db.productVariant.createMany({
        data: cs.flatMap((color) => ss.map((size) => ({ productId: id!, color, size, stock: per }))),
      });
    }

    await db.activityLog.create({
      data: { action: d.id ? "product.update" : "product.create", entity: "Product", entityId: id },
    });
    revalidatePath("/", "layout");
    return { ok: true, id: id! };
  } catch {
    return { ok: false, error: "save_failed" };
  }
}

export async function deleteProductAction(id: string): Promise<Result> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" };
  try {
    await db.product.delete({ where: { id } });
  } catch {
    // Has order history: deactivate instead of deleting.
    await db.product.update({ where: { id }, data: { isActive: false } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateOrderStatusAction(id: string, status: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "forbidden" };
  const parsed = z.enum(["NEW", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED", "RETURNED"]).safeParse(status);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return { ok: false, error: "not_found" };

  await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status: parsed.data } });

    // Credit loyalty points once, when the order completes.
    if (parsed.data === "COMPLETED" && order.userId && order.pointsEarned > 0) {
      const already = await tx.pointsTransaction.findFirst({
        where: { orderId: id, reason: "PURCHASE" },
      });
      if (!already) {
        await tx.pointsTransaction.create({
          data: { userId: order.userId, amount: order.pointsEarned, reason: "PURCHASE", orderId: id },
        });
        await tx.user.update({ where: { id: order.userId }, data: { points: { increment: order.pointsEarned } } });
      }
    }

    // Return stock on cancel/return (only if it was not already restocked).
    if ((parsed.data === "CANCELLED" || parsed.data === "RETURNED") && order.status !== parsed.data
      && order.status !== "CANCELLED" && order.status !== "RETURNED") {
      for (const it of order.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { increment: it.quantity }, soldCount: { decrement: it.quantity } },
        });
        if (it.variantId) {
          await tx.productVariant.update({ where: { id: it.variantId }, data: { stock: { increment: it.quantity } } });
        }
      }
    }

    await tx.activityLog.create({
      data: { userId: admin.id, action: "order.status", entity: "Order", entityId: id, meta: { to: parsed.data } },
    });
  });

  revalidatePath("/[locale]/admin/orders", "page");
  return { ok: true };
}

export async function updateServiceStatusAction(id: string, status: string): Promise<Result> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "forbidden" };
  const parsed = z.enum(["NEW", "REVIEW", "IN_PROGRESS", "DONE", "CANCELLED"]).safeParse(status);
  if (!parsed.success) return { ok: false, error: "invalid" };
  await db.serviceRequest.update({ where: { id }, data: { status: parsed.data } });
  revalidatePath("/[locale]/admin/services", "page");
  return { ok: true };
}
