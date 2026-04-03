import { Request } from "express";

export type UserRole = "admin" | "analyst" | "viewer";

export interface AuthPayload {
  userId: number;
  role: UserRole;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
}
