# ShopSphere ImageKit Integration

## Account setup

1. Create an ImageKit account and delivery URL endpoint.
2. Obtain the public key and private key from the ImageKit developer dashboard.
3. Set the private key only in backend environment variables. Never put it in React or Vite variables.

## Environment variables

```env
IMAGEKIT_PUBLIC_KEY=public_key
IMAGEKIT_PRIVATE_KEY=private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id
APP_MAX_IMAGE_SIZE_MB=5
APP_MAX_IMAGE_REQUEST_SIZE_MB=25
```

Copy `.env.example` to `.env` locally. Render should configure these variables as secret environment variables.

## Backend

Spring properties bind `app.image-kit.*` from `IMAGEKIT_*`. Uploads are implemented by `ImageKitService` and reusable product endpoints are implemented in `AdminProductImageController`.

- `POST /api/v1/admin/products/{productId}/images` multipart `files`
- `PUT /api/v1/admin/products/{productId}/images/{imageId}` multipart `file`
- `DELETE /api/v1/admin/products/{productId}/images/{imageId}`
- `PUT /api/v1/admin/products/{productId}/images/{imageId}/primary`
- `PUT /api/v1/admin/products/{productId}/images/order` JSON array of image IDs
- `GET /api/v1/products/{productId}/images`

The public product detail and catalog APIs continue to return `imageUrl`, `imageKitFileId`, primary, and ordering metadata. The private file ID is not secret, but it is only returned to admin-facing DTO flows and should not be used by client uploads.

## Security

All `/api/v1/admin/**` routes require the backend JWT and `ADMIN` role. Customer roles are denied. Files are limited to JPEG, PNG, and WebP, checked by both declared media type and file signature, and limited to 5 MB.

## Database

Flyway migration `V3__add_imagekit_file_ids.sql` adds `imagekit_file_id` to `product_images`. Existing records and external URLs remain valid.

## Cleanup

Image replacement updates the database to the new ImageKit URL/file ID, then attempts deletion of the old ImageKit file. Deletion failure does not revert a successful database replacement and is logged for manual orphan cleanup. Product image deletion deletes ImageKit first, then removes the database record.

## Delivery transformations

ImageKit delivery URLs may append supported `tr=` parameters. Keep original URLs in MySQL and generate responsive transformed URLs in the UI or CDN edge where useful.

## Deployment

Configure secret variables in Render. The repository `render.yaml` includes placeholders. Redeploy after adding credentials. Frontend Vercel environments do not require the private key and should not receive it.
