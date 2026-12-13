import { handleSubmission } from "@/lib/api";
import { newsletterSchema } from "@/lib/validation";

export const POST = (req: Request) => handleSubmission(req, newsletterSchema, "newsletterSubscribers");
