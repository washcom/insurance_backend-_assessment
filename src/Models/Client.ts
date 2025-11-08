import { Schema, model, Document } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export interface IClient extends Document {
  clientId: string;
  name: string;
  email: string;
  dateOfBirth: Date;
  address: string;
}
const Clientschema = new Schema<IClient>({
  clientId: {
    type: String,
    default: uuidv4,
    unique: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
    match: [/^[\w.-]+@[\w.-]+\.\w+$/, "Invalid email format"],
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  address: {
    type: String,
    required: true,
    trim: true,
  },
},
  {
    timestamps: true,
  }
);

export const Client = model<IClient>("Client", Clientschema);
