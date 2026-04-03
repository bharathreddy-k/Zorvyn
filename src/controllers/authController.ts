import { Request, Response, NextFunction } from "express";
import { get } from "../db/database";
import { comparePassword } from "../utils/password";
import { signToken } from "../utils/jwt";
import { HttpError } from "../utils/httpError";
import { AuthenticatedRequest } from "../types/auth";

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: "admin" | "analyst" | "viewer";
  password_hash: string;
  is_active: number;
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };

    const user = await get<UserRow>(
      "SELECT id, name, email, role, password_hash, is_active FROM users WHERE email = ?",
      [email],
    );

    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }

    if (user.is_active === 0) {
      throw new HttpError(403, "User is inactive");
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      throw new HttpError(401, "Invalid email or password");
    }

    const token = signToken({
      userId: user.id,
      role: user.role,
      email: user.email,
    });

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function me(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "Authentication required");
    }

    const user = await get<Omit<UserRow, "password_hash">>(
      "SELECT id, name, email, role, is_active FROM users WHERE id = ?",
      [req.user.userId],
    );

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.is_active === 1,
    });
  } catch (error) {
    next(error);
  }
}
