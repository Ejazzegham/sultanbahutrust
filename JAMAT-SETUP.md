# Jamat e Bahu: setup (website and app share one Firebase and R2)

Back up first. If the app already has real data, copy it (step 2) before releasing the new app.

1. Deploy `firestore.rules` and `firestore.indexes.json`. The app's `firebase/` folder holds identical copies: keep them the same.
2. Existing data: fill `.env.copy` from `.env.copy.example`, run `node --env-file=.env.copy scripts/copy-app-data.mjs` (check only),
   then add `--write`. Delete `.env.copy` afterwards. Move sign-in accounts with Firebase `auth:export` / `auth:import` (keeps user IDs).
3. Website server: keep the existing FIREBASE_ADMIN_* and CLOUDFLARE_* settings. Add `JAMAT_MEDIA_URL` (the app Worker address).
   `JAMAT_ADMIN_*` and `JAMAT_R2_*` from earlier instructions are no longer used.
4. App: put the website project's values in `.env`, download a new `google-services.json` (and iOS file),
   set PROJECT_ID, PROJECT_NUMBER and bucket_name in `worker/wrangler.toml`, and set the FIREBASE_SERVICE_ACCOUNT secret.
5. `npm install` and `npm run build` (website). Deploy the Worker, then the website.
6. Give app admins access again with `scripts/create-admin.mjs`. Release a new app version.
