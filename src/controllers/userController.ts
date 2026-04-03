import { NextFunction, Request, Response } from "express";
import { all, get, run } from "../db/database";
import { hashPassword } from "../utils/password";
import { HttpError } from "../utils/httpError";

interface UserListRow {
  id: number;
  name: string;
  email: string;
  role: "admin" | "analyst" | "viewer";
  is_active: number;
  created_at: string;
}

export async function createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, email, password, role } = req.body as {
      name: string;
      email: string;
      password: string;
      role: "admin" | "analyst" | "viewer";
    };

    const existing = await get<{ id: number }>("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
      throw new HttpError(409, "Email already exists");
    }

    const passwordHash = await hashPassword(password);

    const result = await run(
      `INSERT INTO users (name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, ?, 1)`,
      [name, email, passwordHash, role],
    );

    const created = await get<UserListRow>(
      "SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?",
      [result.lastID],
    );

    res.status(201).json({
      id: created?.id,
      name: created?.name,
      email: created?.email,
      role: created?.role,
      isActive: created?.is_active === 1,
      createdAt: created?.created_at,
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await all<UserListRow>(
      "SELECT id, name, email, role, is_active, created_at FROM users ORDER BY created_at DESC",
    );

    res.status(200).json(
      users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: u.is_active === 1,
        createdAt: u.created_at,
      })),
    );
  } catch (error) {
    next(error);
  }
}

export async function updateUserStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { isActive } = req.body as { isActive: boolean };

    if (!Number.isInteger(id) || id <= 0) {
      throw new HttpError(400, "Invalid user id");
    }

    const result = await run("UPDATE users SET is_active = ? WHERE id = ?", [isActive ? 1 : 0, id]);

    if (result.changes === 0) {
      throw new HttpError(404, "User not found");
    }

    res.status(200).json({ message: "User status updated" });
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);
    const { role } = req.body as { role: "admin" | "analyst" | "viewer" };

    if (!Number.isInteger(id) || id <= 0) {
      throw new HttpError(400, "Invalid user id");
    }

    const result = await run("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    if (result.changes === 0) {
      throw new HttpError(404, "User not found");
    }

    res.status(200).json({ message: "User role updated" });
  } catch (error) {
    next(error);
  }
}
