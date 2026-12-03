# Castle Mega Store — Cloudflare Pages + PostgreSQL

Premium multi-page storefront migrated from the original Express/Render backend to Cloudflare Pages Functions. Frontend pages and local image assets are retained.

## Pages
- `index.html` — home
- `phones.html`, `accessories.html`, `extravagant.html` — separate collections
- `product.html` — product details
- `cart.html`, `checkout.html` — cart and order-request checkout
- `about.html`, `contact.html` — information pages
- `admin-login.html`, `admin.html` — administrator sign-in and dashboard

## Product image examples
High-resolution, 1600px-wide representative product photos are stored locally in `images/`:
- `phone-product.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1511707171634-5f897ff02aa9)
- `phone-studio.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1589492477829-5e65395b66cc)
- `perfume-product.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1594035910387-fea47794261f)
- `accessory-product.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1)
- `phone-cases.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1535157412991-2ef801c1748b)
- `power-bank.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1585995603413-eb35b5f4a50b)
- `phone-charger.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1731616103600-3fe7ccdc5a59)
- `clothing-product.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1521572163474-6864f9cf17ab)
- `shoes-product.jpg` — [Unsplash photo](https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3)

These are illustrative stock photos, not confirmed photos of specific inventory, models, or brands. They are used for the sample catalog when the product API has no listings; phone accessories are shown as separate sample items. Replace them with your own product photos for accurate listings. See the [Unsplash License](https://unsplash.com/license) for usage terms.

The empty-database sample catalog displays illustrative ZMW example prices so the listing layout can be previewed. These are not verified store prices or offers; confirm the actual item, model/storage, size and selling price before publishing products in the admin dashboard.

The submitted model-specific phone photos are stored in `images/phones/products/` and used by the matching individual sample listings. They replace the previous representative phone photos in the sample Phones catalog. The uploaded files are used at their supplied resolution; confirm current availability, prices and model details before publishing products as live stock. The Oppo image filename was supplied as “oppo reno a70 5g” and the sample listing retains that name pending confirmation.

## Architecture
- Cloudflare Pages serves the static frontend.
- Cloudflare Pages Functions in `functions/` implement `/api/*` endpoints.
- Cloudflare Hyperdrive binding `HYPERDRIVE` connects Functions to the configured PostgreSQL database.
- Staff and administrator accounts share the `admins` PostgreSQL table and have distinct roles and statuses. Public staff signups remain pending until an administrator approves them; pending/rejected accounts cannot sign in or use the dashboard. Staff can manage products, stock, and orders; only administrators can approve staff or manage administrator accounts. The API checks the stored role and status on every request.
- Sessions use signed, HttpOnly, Secure, SameSite=Lax cookies. APIs re-check the account and its role on each request, so deleting an account or changing its role revokes the old permissions immediately. No session token is stored in localStorage.

## 1. Configure PostgreSQL and create the administrator
1. Use the PostgreSQL provider configured for the store. The current Cloudflare Hyperdrive entry has shown an Aiven hostname; use that same database for setup, or replace it with the intended Neon database before continuing.
2. On a trusted local computer with Node.js 20.6+, install dependencies with `npm install`.
3. Copy `.env.example` to `.env`. Put the database's direct PostgreSQL connection string in `DATABASE_URL`. Keep `sslmode=verify-full`; if the provider supplies a custom CA certificate, save it locally and set `PGSSLROOTCERT` to its path in `.env`.
4. Restrict the local secrets file with `chmod 600 .env`. Do not paste the connection string/password into chat or put it in a terminal command. `.env` and local `*.pem`, `*.crt`, and `*.key` files are ignored by Git.
5. Apply the schema with `npm run db:migrate`. This creates the admins, products, and orders tables and adds account roles/statuses; it is safe to run again.
6. Create the first administrator with `npm run admin:create`. The script prompts for the email and reads the password without echoing it to the terminal. Use a unique password of at least 14 characters; 20 or more is recommended. It will not silently change a password if that email already exists.
7. Configure Cloudflare Turnstile for the store's domain. Add `TURNSTILE_SITE_KEY` as a Pages production variable and `TURNSTILE_SECRET_KEY` as a Pages production secret. Include the Pages domain and any custom store domain in the Turnstile widget's allowed hostnames. Public staff requests at `/staff-register` require a successful Turnstile check and remain pending until an administrator approves them in the dashboard's **Staff** tab. Rejected accounts remain disabled.
8. Approved staff can manage products, stock, and orders, but cannot create or view accounts. Only administrators can approve/reject staff or add administrator accounts. Passwords are hashed on the server, require at least 14 characters, and are never shown again.
9. Additional administrators can be added from the **Administrators** tab. Remove an administrator with `npm run admin:delete`; the script asks for the email and explicit confirmation, refuses to remove the last administrator, and locks the account table while deleting.
9. Delete store products from the authenticated dashboard. Product deletion is already restricted to a signed-in admin session.

## 2. Create the product image R2 bucket
1. In the Cloudflare dashboard, open R2 and create a bucket named `castle-product-images`.
2. In the Pages project settings, add an R2 bucket binding named `PRODUCT_IMAGES` to that bucket.
3. For local Wrangler development, R2 can be configured in `wrangler.jsonc`; the existing binding is already declared.

## 3. Create Cloudflare Hyperdrive
1. In the Cloudflare dashboard, open Workers & Pages → Hyperdrive → Create configuration.
2. Choose PostgreSQL and paste the same database's direct connection string (not a pooled endpoint; Hyperdrive supplies pooling).
3. Create the configuration and copy its Hyperdrive ID.
4. Confirm the ID in `wrangler.jsonc` matches this Hyperdrive configuration.
5. The binding name must remain `HYPERDRIVE`.

## 4. Configure Cloudflare Pages
1. Connect the GitHub repository to Cloudflare Pages.
2. Framework preset: None.
3. Build command: `npm install` so Cloudflare has the dependencies needed to bundle Pages Functions.
4. Build output directory: `.` (project root).
5. Ensure the repository root is the folder containing `index.html`, `functions/`, and `wrangler.jsonc`.
6. Enable the Functions deployment by deploying through the Git integration or Wrangler. Do not use dashboard Direct Upload for this project because Pages Functions are required.

## 5. Add production secrets and variables
In the Pages project → Settings → Variables and Secrets, add:
- `JWT_SECRET` — a random secret of at least 32 characters (use 64+ random characters generated locally).
- `WHATSAPP_NUMBER` — your store's full international number, digits only, e.g. Zambia starts with `260`.

Generate the secret locally with `openssl rand -base64 48` and paste it directly into the Cloudflare secret field; do not send it in chat or commit it. Do not add `DATABASE_URL` to Pages. The runtime database connection comes from the `HYPERDRIVE` binding. Set secrets separately for Production and Preview if Preview deployments are enabled.

## 6. Deploy
- Commit and push the complete project to GitHub; Cloudflare Pages should build/deploy it.
- Or run `npm install` then `npx wrangler pages deploy .` after authenticating Wrangler and configuring the Pages project.
- Confirm `https://YOUR-DOMAIN/api/health` returns `{ "ok": true, ... }`.
- Confirm `https://YOUR-DOMAIN/api/products` returns an array.
- Sign in at `/admin-login.html`, add a test product, place a test order, and verify both in the dashboard before launch.

## Local development
1. Copy `.dev.vars.example` to `.dev.vars` and set a strong `JWT_SECRET` and `WHATSAPP_NUMBER`.
2. Create a local Hyperdrive development configuration or use Wrangler's Hyperdrive local connection settings with the configured PostgreSQL database. Do not commit `.dev.vars`.
3. Run `npm install` and `npm run dev`.

## Lenco payment integration
Lenco integration is not active because merchant API credentials and the exact approved collection API details are required. Configure `LENCO_SECRET_KEY` and `LENCO_BASE_URL` before enabling server-side collection. Do not expose the secret key in browser JavaScript or commit it to the repository. Until then, checkout remains an order-request flow.

## Important order/payment limitation
Checkout stores an order request and provides the existing WhatsApp-based confirmation flow. It does not automatically collect or verify card/mobile-money payments. Mark an order as paid only after independently confirming the payment.

## Production checklist
- Use a strong unique admin password and JWT secret.
- Configure Hyperdrive and run the migration before deploying the API.
- Verify cookie-based admin login over HTTPS.
- Test product create/edit/delete and order submission/status updates.
- Configure database backups and periodically test restore.
- Add rate limiting / bot protection to login and checkout before public launch.
- Review privacy, delivery, returns and payment terms for your business.
