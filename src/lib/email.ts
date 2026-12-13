import "server-only";

/** Resend HTTP API. Returns true only when the provider accepts the message. */
export async function sendEmail(to: string, subject: string, text: string) {
  const { RESEND_API_KEY: key, EMAIL_FROM: from } = process.env;
  if (!key || !from) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: `${subject} | Sultan Bahu Trust`, text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
