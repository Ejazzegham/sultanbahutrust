import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  // Honeypot: real people leave this empty.
  website: z.string().max(0).optional(),
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

/* ───────── Phase 2: contact + volunteer ───────── */

export const volunteerInterests = [
  { key: "education", label: "Education" },
  { key: "healthcare", label: "Healthcare" },
  { key: "food", label: "Food distribution" },
  { key: "water", label: "Clean water" },
  { key: "emergency", label: "Emergency relief" },
  { key: "fundraising", label: "Fundraising & events" },
  { key: "admin", label: "Office & administration" },
  { key: "media", label: "Media & outreach" },
] as const;

export const volunteerAvailability = [
  { key: "weekdays", label: "Weekdays" },
  { key: "weekends", label: "Weekends" },
  { key: "evenings", label: "Evenings" },
  { key: "flexible", label: "Flexible" },
] as const;

const phoneRe = /^[+()\d\s-]{7,20}$/;
const phone = z.string().trim().regex(phoneRe, "Enter a valid phone number");
const honeypot = z.string().max(0).optional();

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  phone: phone.or(z.literal("")).optional(),
  subject: z.string().trim().min(3, "Enter a subject").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000, "Message is too long (2000 characters max)"),
  website: honeypot,
});
export type ContactInput = z.infer<typeof contactSchema>;

export const volunteerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  phone,
  city: z.string().trim().min(2, "Enter your city").max(80),
  skills: z.string().trim().min(2, "Tell us about your skills").max(300),
  interests: z.array(z.enum(volunteerInterests.map((i) => i.key) as [string, ...string[]])).min(1, "Choose at least one area of interest"),
  availability: z.enum(volunteerAvailability.map((a) => a.key) as [string, ...string[]], { error: "Choose your availability" }),
  experience: z.string().trim().max(1000).optional(),
  message: z.string().trim().max(1000).optional(),
  consent: z.boolean().refine((v) => v === true, "Please confirm to continue"),
  website: honeypot,
});
export type VolunteerInput = z.infer<typeof volunteerSchema>;
