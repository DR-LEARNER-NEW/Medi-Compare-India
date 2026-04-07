import { Router, type IRouter } from "express";
import healthRouter from "./health";
import medicinesRouter from "./medicines";

const router: IRouter = Router();

router.use(healthRouter);
router.use(medicinesRouter);

export default router;
