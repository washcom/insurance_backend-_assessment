import { Router } from "express";
import { submitClaim,processClaim,getClaimsByClient,getTotalPremiumByClient,getTotalClaimsByPolicyType } from "../Controllers/Claims.controller";
import { validate } from "../middleware/validate";
import { submitClaimSchema } from "../validation/schemas";

const ClaimsRouter = Router();

// Route to submit a new claim
ClaimsRouter.post("/submit-claim", validate(submitClaimSchema), submitClaim); 
// Route to process a claim
ClaimsRouter.post("/process-claim/:claimId", processClaim);

// Route to get claims by client ID
ClaimsRouter.get("/client/:clientId", getClaimsByClient);
// Route to get total premium by client ID
ClaimsRouter.get("/total-premium-by-client/:clientId", getTotalPremiumByClient);

// Route to get total claims by policy type
ClaimsRouter.get("/total-claims-by-policy-type", getTotalClaimsByPolicyType);
export default ClaimsRouter;