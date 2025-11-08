import { submitClaimSchema } from "../validation/schemas";
import { Request, Response } from "express";
import { Policy } from "../Models/Policy";
import { Client } from "../Models/Client";
import { Claims } from "../Models/Claims";
import mongoose from "mongoose";



export async function submitClaim(req: Request, res: Response) {
  // Validate request body
  const { error, value } = submitClaimSchema.validate(req.body, { abortEarly: false });
  if (error) return res.status(400).json({ error: error.message });

  try {
    // Verify policy exists and belongs to client
    const policy = await Policy.findOne({ policyId: value.policyId });
    if (!policy)
      return res.status(404).json({ error: "Policy not found or does not belong to client" });

    // Ensure policy is active
    if (policy.status !== "active")
      return res.status(400).json({ error: "Cannot submit claim for inactive or expired policy" });

    // Ensure claim amount does not exceed coverage
    if (value.claimAmount > policy.coverageAmount)
      return res.status(400).json({ error: "Claim amount exceeds policy coverage" });

    // Create the claim with status 'submitted'
    const claimData = {
      ...value,
      clientId: policy.clientId,
      policyId: policy._id,
      status: "submitted"
    };
    const claim = await Claims.create(claimData);

    return res.status(201).json(claim);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

export const processClaim = async (req: Request, res: Response) => {
  const { claimId } = req.params;
  try {
    const claim = await Claims.findOne({ claimId: claimId }).populate('policyId');
    if (!claim) {
      return res.status(404).json({ error: "Claim not found" });
    }
    const policy = claim.policyId as any;
    if (!policy) {
      return res.status(404).json({ error: "Associated policy not found" });
    }
    if (policy.status !== "active") {
      claim.status = "rejected";
      claim.disbursementAmount = 0;
      await claim.save();
      return res.status(400).json({ error: "Policy is not active. Claim rejected.", claim });
    }
    if (claim.claimAmount <= policy.coverageAmount) {
      claim.status = "approved";
      claim.disbursementAmount = claim.claimAmount;
    } else {
      claim.status = "rejected";
      claim.disbursementAmount = 0;
    }
    await claim.save();
    return res.status(200).json(claim);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// filter claims by clientId

export const getClaimsByClient = async (req: Request, res: Response) => {
  const { clientId } = req.params;
  console.log("Fetching claims for clientId:", clientId);

  try {
    const claims = await Claims.aggregate([
      // Match claims by clientId
      { $match: { clientId: new mongoose.Types.ObjectId(clientId) } },

      // Lookup policy details
      {
        $lookup: {
          from: "policies",
          localField: "policyId",
          foreignField: "_id",
          as: "policy"
        }
      },
      { $unwind: "$policy" },

      // Optional: Lookup client info
      {
        $lookup: {
          from: "clients",
          localField: "clientId",
          foreignField: "_id",
          as: "client"
        }
      },
      { $unwind: "$client" },

      // Group by claim status
      {
        $group: {
          _id: "$status",
          totalClaims: { $sum: 1 },
          claims: {
            $push: {
              claimId: "$claimId",
              claimDate: "$claimDate",
              claimAmount: "$claimAmount",
              disbursementAmount: "$disbursementAmount",
              description: "$description",
              policy: {
                _id: "$policy._id",
                policyNumber: "$policy.policyNumber",
                policyType: "$policy.policyType",
                startDate: "$policy.startDate",
                endDate: "$policy.endDate",
                premiumAmount: "$policy.premiumAmount",
                coverageAmount: "$policy.coverageAmount",
                status: "$policy.status",
                policyId: "$policy.policyId"
              }
            }
          },
          client: { $first: { _id: "$client._id", name: "$client.name" } } // include client once
        }
      },

      { $sort: { _id: 1 } } // optional: sort statuses alphabetically
    ]);

    return res.status(200).json(claims);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// get total premium amount by clientId

export const getTotalPremiumByClient = async (req: Request, res: Response) => {
  const { clientId } = req.params;

  try {
    const result = await Policy.aggregate([
      { $match: { clientId: new mongoose.Types.ObjectId(clientId) } }, // filter by client
      {
        $group: {
          _id: "$clientId",
          totalPremium: { $sum: "$premiumAmount" }, // sum all premiums
          policiesCount: { $sum: 1 } 
        }
      }
    ]);

    if (!result.length) return res.status(404).json({ message: "No policies found for this client" });

    return res.status(200).json(result[0]); // return totalPremium and policiesCount
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

// get total claims by policy type

export const getTotalClaimsByPolicyType = async (req: Request, res: Response) => {
  try {
    const result = await Claims.aggregate([
      // Join policies to get policyType
      {
        $lookup: {
          from: "policies",
          localField: "policyId",
          foreignField: "_id",
          as: "policy"
        }
      },
      { $unwind: "$policy" }, // flatten policy array

      // Group by policyType
      {
        $group: {
          _id: "$policy.policyType",
          totalClaims: { $sum: 1 },
          totalClaimAmount: { $sum: "$claimAmount" }
        }
      },
      { $sort: { _id: 1 } } 
    ]);

    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};