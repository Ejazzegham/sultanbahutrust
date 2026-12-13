import { handleSubmission } from "@/lib/api";
import { contactSchema } from "@/lib/validation";

export const POST = (req: Request) => handleSubmission(req, contactSchema, "contactMessages");
