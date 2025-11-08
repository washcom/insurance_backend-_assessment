import dotenv from "dotenv";
import express from "express";
import { ConnectDb } from "./Config/Mongodb_connection";
import ClientRoutes from "./Routes/Clients.routes";
import policyRoutes from "./Routes/policy.routes";
import claimsRoutes from "./Routes/Claims.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

// Connect to MongoDB
if (process.env.NODE_ENV !== "test") {
  ConnectDb();
}


app.get("/", (req, res) => {
  res.send(`Server is running successfully!`);
}
);

app.use("/api/clients", ClientRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/claims", claimsRoutes);

export default app;