# Titus 3D Prints

Custom 3D-print quote request website for **https://titus3dprint.store/**.

## Included
- Responsive custom-print request form
- Customer name, email, item, quantity, colors, and design details
- Optional PNG/JPG/WEBP reference image (maximum 5 MB)
- Email notification to `titusf2014@gmail.com`
- Quote-request flow; no card details or payment are collected by this form

## Deploy with Cloudflare Workers

1. Install Node.js.
2. Clone this repository and open a terminal in the project folder.
3. Run `npx wrangler login`.
4. Verify a sending domain with Resend: https://resend.com/domains
5. Set the Resend API key:
   `npx wrangler secret put RESEND_API_KEY`
6. Set a sender address on the verified Resend domain:
   `npx wrangler secret put MAIL_FROM`
   Enter a value such as `Titus 3D Prints <orders@YOUR-VERIFIED-DOMAIN>` using your real verified domain.
7. Deploy:
   `npx wrangler deploy`

## Connect the custom domain

After deployment, open the Worker in the Cloudflare dashboard, choose **Settings → Domains & Routes**, and add `titus3dprint.store` (and optionally `www.titus3dprint.store`). Follow Cloudflare's DNS prompts. If the domain is already attached to another hosting service, move it only after confirming the new Worker deployment is ready.

## Important
- Email delivery will not work until both Resend secrets are configured and the sender domain is verified.
- Keep API keys in Cloudflare Worker secrets. Never put them in website HTML or commit them to GitHub.
- The form sends quote requests only. It does not charge customers.
- Fourthwall checkout is not connected yet. The store URL alone does not authorize API access; add the appropriate Fourthwall Storefront API credentials as Worker secrets before implementing checkout.
- GitHub Pages alone cannot run the email backend. Deploy this project to Cloudflare Workers.
