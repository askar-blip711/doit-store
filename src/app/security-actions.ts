"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function changeAdminPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const admin = await requireAdmin();
    if (!admin) return { ok: false, error: "forbidden" };

    const { currentPassword, newPassword, confirmPassword } = input;
    if (!currentPassword || !newPassword || !confirmPassword) {
      return { ok: false, error: "missing" };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: "short" };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, error: "mismatch" };
    }

    const user = await db.user.findUnique({ where: { id: admin.id } });
    if (!user || !user.passwordHash) {
      return { ok: false, error: "not_found" };
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return { ok: false, error: "wrong_current" };
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await db.user.update({
      where: { id: user.id },
      data: { passwordHash: hash },
    });

    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || "server_error" };
  }
}
