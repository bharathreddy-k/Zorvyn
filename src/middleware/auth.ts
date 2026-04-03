import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../types/auth";
import { verifyToken } from "../utils/jwt";
import { HttpError } from "../utils/httpError";
import { get } from "../db/database";

interface DbUserStatus {
  id: number;
  is_active: number;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new HttpError(401, "Missing or invalid authorization token");
    }

    const token = header.slice(7);
    const payload = verifyToken(token);

    const dbUser = await get<DbUserStatus>("SELECT id, is_active FROM users WHERE id = ?", [
      payload.userId,
    ]);

    if (!dbUser || dbUser.is_active === 0) {
      throw new HttpError(401, "User not found or inactive");
    }

    req.user = payload;
    next();
  } catch (error) {
    next(error);
  }
}
