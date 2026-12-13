# Deployment and handover

## 1. Local setup
1. Install Node.js 22.18 or newer.
2. `npm install`
3. Copy `.env.example` to `.env` and fill it in. Never commit this file.
4. `npm run dev`, then open http://localhost:3000

## 2. Firebase
1. Create a project and add a Web app.
2. Authentication: enable Email/Password.
3. Firestore: create a database in production mode.
4. Copy the web config into `NEXT_PUBLIC_FIREBASE_*`.
5. Project settings > Service accounts > generate a key. Fill `FIREBASE_ADMIN_*`. Keep the private key in quotes on one line with `\n`.
6. Deploy rules and indexes:
   `npx firebase-tools login`
   `npx firebase-tools deploy --only firestore --project YOUR_PROJECT_ID`
7. Set `NEXT_PUBLIC_FORMS_CONNECTED=true`.

## 3. First administrator
1. Register on the website and verify the email.
2. `npm run set-role -- you@example.com superadmin`
3. Sign out, sign in again, and open `/admin`.

## 4. Cloudflare R2 (images and PDFs)
1. Create a bucket and an API token (Object Read & Write, this bucket only).
2. Connect a public custom domain and set `R2_PUBLIC_URL` to it.
3. Bucket CORS: your site origin and `http://localhost:3000`, method `PUT`, header `Content-Type`.
4. Fill the `CLOUDFLARE_*` values.

## 5. Email and donations
- Email: verify a sending domain in Resend, then set `RESEND_API_KEY` and `EMAIL_FROM`.
- Donations: check the bank accounts in `src/config/bank-accounts.ts` and set `NEXT_PUBLIC_CURRENCY`. Donations stay pending until an admin confirms the bank reference at `/admin/donations`.

## 6. Vercel
1. Push the project to a private GitHub repository.
2. Import it in Vercel.
3. Add every variable from your `.env` under Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to the live https address.
4. Deploy. Redeploy after changing any variable.
5. Add your domain in Vercel, follow its DNS instructions, and add the domain to Firebase Authentication > Authorized domains.

## 7. Before launch
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`
- Delete sample content and set `NEXT_PUBLIC_SHOW_SAMPLE_NOTICE=false`.
- Enter verified organization details and have the Privacy Policy and Terms reviewed.
- Test on the live site: register, verify, password reset, contact, volunteer, donation and confirmation, receipt, image upload, admin edit.
- Check on a phone that a normal user cannot open `/admin`.

## 8. Google sign-in
1. Firebase > Authentication > Sign-in method: enable Google and choose a support email.
2. Test on `http://localhost:3000`, not the network IP. Add your live domain under Authorized domains.

## Not included
These were in the original brief and are not built:
- Firebase App Check.
- Online payment gateway and recurring payments (bank transfer only).
- Automated Firestore rules tests.
- Cloudflare Images (Next.js optimizes images instead).
