import Joi from "joi";

//checking for age greater than or equal to 18

const isAdult = (value: Date, helpers: Joi.CustomHelpers) => {
  const dob = new Date(value);
  const ageDiff = Date.now() - dob.getTime();
  const age = new Date(ageDiff).getUTCFullYear() - 1970;

  if (age < 18) {
    return helpers.error("any.custom", {
      message: "User must be at least 18 years old",
    });
  }
  return value;
}

// Create Client

export const createClientSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    "string.empty": "Name is required",
  }),
  email: Joi.string().email().required().messages({
    "string.email": "Invalid email format",
    "string.empty": "Email is required",
  }),
  dateOfBirth: Joi.date().less('now').required().custom(isAdult).messages({
    "date.less": "Date of birth must be in the past",
  }),
  address: Joi.string().min(2).required().messages({
    "string.empty": "Address is required",
  }),
});

// Create policy
export const createPolicySchema = Joi.object({
  clientId: Joi.string().required(),
  policyNumber: Joi.string().alphanum().min(5).required(),
  policyType: Joi.string().valid("life", "health", "auto", "home").required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref("startDate")).required(),
  premiumAmount: Joi.number().positive().required(),
  coverageAmount: Joi.number().positive().required(),
  status: Joi.string().valid("active", "expired", "cancelled").default("active"),
});

// submit claim
export const submitClaimSchema = Joi.object({
  policyId: Joi.string().required(),  
  claimDate: Joi.date().required(),
  claimAmount: Joi.number().positive().required(),
  status: Joi.string().valid("submitted", "approved", "rejected", "paid").default("submitted"),
  description: Joi.string().max(500).optional(),
  disbursementAmount: Joi.number().min(0).optional(),
});
