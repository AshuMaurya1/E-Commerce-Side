# Vercel + Render Deployment

## Render backend

1. Create a new Render Web Service from this Git repository.
2. Select Docker as the runtime.
3. Set Dockerfile path to `backend/Dockerfile` and Docker context to the repository root.
4. Set the health check path to `/actuator/health`.
5. Add the environment variables below.

### Required backend variables

- `SPRING_PROFILES_ACTIVE=prod`
- `DB_HOST=<MySQL host>`
- `DB_PORT=3306`
- `DB_NAME=<MySQL database name>`
- `DB_USERNAME=<MySQL username>`
- `DB_PASSWORD=<MySQL password>`
- `DB_USE_SSL=true` for MySQL hosts that require TLS
- `FRONTEND_URL=https://<your-project>.vercel.app`
- `COOKIE_SECURE=true`
- `COOKIE_SAME_SITE=None`
- `JWT_SECRET=<random 32-plus-character secret>`
- `APP_SEED_ADMIN_EMAIL=<production admin email>`
- `APP_SEED_ADMIN_PASSWORD=<strong production admin password>`
- `APP_PAYMENT_SIMULATION_ENABLED=false`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for persistent image uploads
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` for persistent ImageKit product uploads
- `APP_MAX_IMAGE_SIZE_MB=5`, `APP_MAX_IMAGE_REQUEST_SIZE_MB=25`

The repository includes `render.yaml`, which can be imported as a Render Blueprint. Secret database and frontend values must still be entered in Render.

## Vercel frontend

1. Import the Git repository into Vercel.
2. Set the Vercel Root Directory to `frontend`.
3. Use `npm install` as the install command, `npm run build` as the build command, and `dist` as the output directory. The `vercel.json` configuration uses these paths relative to the frontend project directory.
4. Set the Vercel environment variable `VITE_API_URL` to your deployed Render backend URL (for example `https://e-commerce-backend-b3qf.onrender.com`, without `/api/v1` appended twice).
5. Optionally set `VITE_RAZORPAY_KEY_ID` to the public Razorpay key ID.
6. Deploy the project (or trigger a new Vercel redeploy after updating `VITE_API_URL`, since Vite embeds `VITE_*` variables at build time).

The repository includes `vercel.json` configured for SPA routing in the `frontend` project root.

## After deployment

1. Replace `FRONTEND_URL` in Render with the final Vercel domain.
2. Redeploy the Render backend.
3. Use the production HTTPS URLs for Razorpay webhooks.
4. Use Cloudinary for persistent product image uploads; the local filesystem is ephemeral on hosted platforms.
5. Verify `/actuator/health` and then test login, refresh, cart, checkout, and admin uploads.
