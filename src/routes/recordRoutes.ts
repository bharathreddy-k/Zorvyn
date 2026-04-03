import { Router } from "express";
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
} from "../controllers/recordController";
import { allowRoles } from "../middleware/rbac";
import { validateBody } from "../middleware/validate";
import { createRecordSchema, updateRecordSchema } from "../validators/recordValidators";

const router = Router();

router.get("/", allowRoles("admin", "analyst"), listRecords);
router.post("/", allowRoles("admin"), validateBody(createRecordSchema), createRecord);
router.patch("/:id", allowRoles("admin"), validateBody(updateRecordSchema), updateRecord);
router.delete("/:id", allowRoles("admin"), deleteRecord);

export default router;
