import { Router } from "express"; 
import { createClient } from "../Controllers/Client.contoller";
import { validate } from "../middleware/validate";
import { createClientSchema } from "../validation/schemas";

const ClientsRouter = Router();

// Route to create a new client
ClientsRouter.post("/create-client", validate(createClientSchema), createClient);

export default ClientsRouter;