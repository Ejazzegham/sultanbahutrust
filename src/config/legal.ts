/**
 * Legal page content. DRAFT — written as a starting point and NOT legally reviewed.
 * Phase 6 moves these into Firestore so administrators can edit them; the page component stays the same.
 * The Trust must have these reviewed by a qualified professional before launch.
 */
export interface LegalSection {
  id: string;
  title: string;
  body: string[];
}

export const legalLastUpdated = "December 2026 (draft)";

export const privacySections: LegalSection[] = [
  { id: "information", title: "Information we collect", body: ["We collect information you give us directly: your name, email address and phone number when you register, donate, volunteer, subscribe to updates or contact us, and any message you choose to include.", "We also receive basic technical data (such as browser type and pages visited) when you use the website."] },
  { id: "use", title: "How personal data is handled", body: ["We use your information to process donations and issue receipts, respond to your messages, review volunteer applications, send updates you asked for, keep the website secure and meet legal obligations.", "Access to personal data is limited to authorised Trust administrators."] },
  { id: "donations", title: "Donation information", body: ["Donation records (amount, date, project or cause, payment status and reference) are stored so receipts and reports can be produced. Donor names and personal details are never displayed publicly. If you donate anonymously, your name is not shown in any public listing.", "Card and payment credentials are handled by the payment provider and are not stored on this website."] },
  { id: "cookies", title: "Cookies and local storage", body: ["The website uses essential cookies or similar storage to keep you signed in and protect forms from abuse. If analytics are enabled, they will be configured with privacy in mind and this section will be updated."] },
  { id: "third-parties", title: "Third-party services", body: ["We rely on trusted providers to run the website, including cloud hosting and database services (Google Firebase), media storage and delivery (Cloudflare), email delivery and a payment provider. These providers process data only to deliver their service to us."] },
  { id: "security", title: "Data security", body: ["We apply technical and organisational measures to protect personal data, including access controls and encrypted connections. No online system can be guaranteed completely secure."] },
  { id: "rights", title: "Your rights", body: ["You can ask to see, correct or delete the personal data we hold about you, or to stop receiving updates. Signed-in donors can manage their profile and request account deletion from their dashboard. Some records, such as donation receipts, may need to be kept for legal or accounting reasons."] },
  { id: "contact", title: "Contact", body: ["For privacy questions, please use the contact page. The Trust will add its official privacy contact details here."] },
];

export const termsSections: LegalSection[] = [
  { id: "use", title: "Use of this website", body: ["By using this website you agree to use it lawfully and not to disrupt its operation, attempt unauthorised access, or submit false or harmful content."] },
  { id: "accounts", title: "Accounts", body: ["You are responsible for keeping your login details confidential and for activity under your account. Roles such as administrator cannot be self-assigned and are granted only by the Trust."] },
  { id: "donations", title: "Donation conditions", body: ["Donations are voluntary. Funds are directed to the cause or project you select, or used where most needed if you do not select one.", "A donation is recorded as successful only after the payment provider confirms it. Refund requests are considered case by case; the Trust will publish its refund policy here."] },
  { id: "content", title: "Content and information", body: ["We aim to keep information accurate and up to date, but do not guarantee that every page is complete or current. Project funding figures are calculated from verified donation records."] },
  { id: "links", title: "Third-party links", body: ["The website may link to external sites. We are not responsible for their content or practices."] },
  { id: "liability", title: "Limitation of liability", body: ["To the extent permitted by law, the Trust is not liable for losses arising from use of, or inability to use, this website. Nothing here limits liability that cannot be limited by law."] },
  { id: "changes", title: "Changes to these terms", body: ["We may update these terms from time to time. Continued use of the website means you accept the updated terms."] },
  { id: "contact", title: "Contact", body: ["Questions about these terms can be sent through the contact page."] },
];
