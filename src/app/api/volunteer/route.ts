import { handleSubmission } from "@/lib/api";
import { volunteerSchema } from "@/lib/validation";

export const POST = (req: Request) => handleSubmission(req, volunteerSchema, "volunteerApplications");
