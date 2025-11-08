import { Router } from "express";
import { createPolicySchema } from "../validation/schemas";
import { createPolicy } from "../Controllers/Policy.controller";
import { validate } from "../middleware/validate";

const PolicyRouter = Router();

// Route to create a new policy
PolicyRouter.post("/create-policy", validate(createPolicySchema), createPolicy);

export default PolicyRouter;