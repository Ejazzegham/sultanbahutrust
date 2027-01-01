// Usage: npm run set-role -- user@example.com superadmin
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const [email, role] = process.argv.slice(2);
if (!email || !["donor", "volunteer", "admin", "superadmin"].includes(role)) {
  console.error("Usage: npm run set-role -- <email> <donor|volunteer|admin|superadmin>");
  process.exit(1);
}
initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
});
const auth = getAuth();
const user = await auth.getUserByEmail(email);
await auth.setCustomUserClaims(user.uid, { ...user.customClaims, role });
await auth.revokeRefreshTokens(user.uid);
console.log(`${email} is now ${role}. They must sign in again.`);
