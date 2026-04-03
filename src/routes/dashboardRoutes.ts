import { Router } from "express";
import { getSummary, getTrends } from "../controllers/dashboardController";
import { allowRoles } from "../middleware/rbac";

const router = Router();

router.get("/summary", allowRoles("admin", "analyst", "viewer"), getSummary);
router.get("/trends", allowRoles("admin", "analyst", "viewer"), getTrends);

export default router;
