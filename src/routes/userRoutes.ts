import { Router } from "express";
import {
  createUser,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from "../controllers/userController";
import { allowRoles } from "../middleware/rbac";
import { validateBody } from "../middleware/validate";
import {
  createUserSchema,
  updateUserRoleSchema,
  updateUserStatusSchema,
} from "../validators/userValidators";

const router = Router();

router.use(allowRoles("admin"));

router.post("/", validateBody(createUserSchema), createUser);
router.get("/", listUsers);
router.patch("/:id/status", validateBody(updateUserStatusSchema), updateUserStatus);
router.patch("/:id/role", validateBody(updateUserRoleSchema), updateUserRole);

export default router;
