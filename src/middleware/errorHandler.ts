import { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError";

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ message: err.message });
    return;
  }

  if ((err as Error & { message?: string }).message?.includes("SQLITE_CONSTRAINT")) {
    res.status(409).json({ message: "Operation violates database constraints" });
    return;
  }

  res.status(500).json({ message: "Internal server error" });
}
