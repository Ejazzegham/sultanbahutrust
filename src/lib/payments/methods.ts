import "server-only";
import { bankAccounts } from "@/config/bank-accounts";

/**
 * Bank transfer is the only method. An online gateway would be added here: create its checkout
 * on the server, verify its signed webhook, then call settleDonation() from services/donations.
 */
export const bankDetails = () =>
  bankAccounts.map((a) => [a.title, ...a.rows.map(([label, value]) => `${label}: ${value}`)].join("\n")).join("\n\n");
