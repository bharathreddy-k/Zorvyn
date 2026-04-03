import { NextFunction, Response } from "express";
import { AuthenticatedRequest, UserRole } from "../types/auth";
import { HttpError } from "../utils/httpError";

export function allowRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new HttpError(403, "You do not have permission for this action"));
      return;
    }

    next();
  };
}
