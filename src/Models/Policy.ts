import { Schema,model,Document,Types } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export type policyType = "life" | "health" | "auto" | "home";
export type policyStatus = "active" | "cancelled" | "expired";

export interface IPolicy extends Document {
policyId: string;
clientId: Types.ObjectId;
policyNumber: string;
policyType: policyType;
startDate: Date;
endDate: Date;
premiumAmount: number;
coverageAmount: number;
status: policyStatus;
}
const Policyschema = new Schema<IPolicy>({
  policyId: {
    type: String,
    default: uuidv4,
    unique: true,
  },
  clientId: {
    type: Schema.Types.ObjectId,
    ref: "Client",
    required: true,
  },
  policyNumber: { 
    type: String,
    required: true,
    unique: true,
  },
  policyType: {
    type: String,
    enum: ["life", "health", "auto", "home"],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  premiumAmount: {
    type: Number,
    required: true,
    min: [0, "Premium amount must be positive"],
  },
  coverageAmount: {
    type: Number,
    required: true,
    min: [0, "Coverage amount must be positive"],
  },
  status: {
    type: String,
    enum: ["active", "cancelled", "expired"],
    default: "active",
  },
},
  {
    timestamps: true,
  }
);
export const Policy = model<IPolicy>("Policy", Policyschema);