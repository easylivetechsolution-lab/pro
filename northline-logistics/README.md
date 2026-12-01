<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/377860a7-4aea-4acb-b3c5-c8207f716ed7

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Northline API in the workspace

The main workspace app runs at `http://localhost:5173`. Its `/api/*` requests are proxied to the Northline Express service on port `3000`; the workspace `npm run dev` command starts both processes. Set `GEMINI_API_KEY` in `northline-logistics/.env` to enable the AI concierge and report generation.

For a production build of the main workspace, set `VITE_NORTHLINE_API_URL` to the HTTPS origin hosting this Express API. Set `CORS_ORIGINS` on the API host to the exact website origin. The Vite proxy only applies in development. Configure `NORTHLINE_ADMIN_PASSWORD` (at least 12 characters) and `NORTHLINE_SESSION_SECRET` (at least 32 random characters) on the API host for staff access to CRM and AI Operations. The staff console uses a shared password and signed HttpOnly browser session; rotate both secrets if access should be revoked.

### Durable operations state

Apply `supabase/migrations/202612010001_northline_ops_snapshot.sql` to the Northline Supabase project, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the API host. The server loads this private database snapshot at startup and waits for writes to persist before returning API success. Without those settings, it uses `.data/northline-ops.json` for local development. Keep the service role key on the API host only. The snapshot adapter is for one API writer instance; move to normalized transactional tables before scaling horizontally.

The homepage analytics display sample data; public visitors do not receive the live CRM/referral snapshot. CRM, policy, and operations endpoints require staff authentication. This shared-password login is a first access boundary, not individual accounts or role-based access. Stripe checkout and Twilio transactional SMS are implemented but require provider credentials; live TMS, ELD/GPS, e-signature, and WhatsApp services still need provider-specific integration. Email delivery requires Resend credentials; otherwise messages stay queued for staff review.

First-party visitor telemetry records page/chapter views and quote, dock reservation, account request, and document-analysis actions. It stores fixed page/action/category labels only; visitor names, emails, phone numbers, cookies, and cross-site identifiers are not collected. The request IP is used transiently for rate limiting and is not written into visitor records. The API limits anonymous events to 50 per IP per ten minutes and retains the latest 2,000 events in the operations snapshot. BI reports show event counts, not unique visitor counts. Existing seeded example events are removed during state load/migration.

### Public lead and booking flows

Website freight quotes and commercial account requests are saved into the operations CRM and create dispatch/sales notifications. Eligible non-escalated quote requests can reserve an open pickup dock window; the API rechecks the slot before writing the appointment. A dock reservation is not a final freight rate, paid load booking, or dispatch assignment. Escalated quotes go to staff review. Account applications enter the sales queue; billing terms and portal credentials are not issued automatically.

The quote page accepts PDF and common image uploads for Gemini extraction of shipment details. Files are processed inline by the Gemini API, are not written to Northline storage, and are rate-limited and capped at 8 MB. Extracted values are shown for review and only reach the CRM after the visitor applies them and submits the quote. Gemini structured document extraction is documented in Google's [document understanding guide](https://ai.google.dev/gemini-api/docs/document-processing).

When `autoRecoverQuotes` is enabled and `GEMINI_API_KEY` is configured, the single API process checks once per minute for quoted leads due at 2 hours, 24 hours, and 3 days after the quote. It generates at most three personalized messages per sweep. With Resend configured, recovery messages are sent automatically; otherwise they remain queued for staff review. Quote acknowledgements, account-request acknowledgements, and dock booking confirmations also send through Resend when configured. Staff can manually send any queued email from the outbox. To enable delivery, set `RESEND_API_KEY` and `NORTHLINE_EMAIL_FROM` on the API host and verify that sender domain with Resend. Sends use the email record ID as an idempotency key to avoid duplicates during retries. See Resend's [email API](https://resend.com/docs/api-reference/emails/send-email) and [idempotency guidance](https://resend.com/docs/dashboard/emails/idempotency-keys).

Staff can create a Stripe deposit checkout only for a quoted lead with a reserved dock slot. Staff must approve the full freight price and deposit percent; customer estimates are never charged automatically. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the HTTPS `NORTHLINE_PUBLIC_URL`, then register `/api/payments/stripe-webhook` in Stripe for Checkout completed, async payment success/failure, and expiration events. CRM stage changes to Booked only after a signed Stripe webhook confirms payment. Dock slot reservation by itself does not mean the load is booked. Stripe keys remain server-side. See Stripe's [Checkout integration](https://docs.stripe.com/payments/existing-customers?platform=web&ui=stripe-hosted) and [webhook signature guidance](https://docs.stripe.com/events/manage-webhook-endpoints).

Transactional SMS uses Twilio only when the customer checks the explicit opt-in on the quote form and supplies an E.164 phone number. Quote, dock reservation, and paid-load updates are logged; they remain queued when Twilio is not configured. To enable delivery, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and exactly one sender (`TWILIO_FROM_NUMBER` or `TWILIO_MESSAGING_SERVICE_SID`). Configure the Twilio inbound messaging webhook as an HTTPS POST to `/api/sms/inbound` on `NORTHLINE_PUBLIC_URL`; signed STOP/START messages update stored consent, and Twilio's SDK validates signatures. Message sends include a signed delivery-status callback at `/api/sms/status-callback`. The initial and subsequent texts include STOP instructions. Complete Twilio sender verification and any applicable carrier registration before production sends. See Twilio's [SMS quickstart](https://www.twilio.com/docs/messaging/quickstart), [webhook security](https://www.twilio.com/docs/usage/webhooks/webhooks-security), and [messaging policy](https://www.twilio.com/en-us/legal/messaging-policy).

After a deposit is confirmed, dispatch receives a persisted equipment capability suggestion based on the fleet catalogue. It is deliberately not an automatic tractor/driver assignment: no live TMS, ELD, GPS, driver HOS, or unit availability feed is configured in this project. Dispatch must confirm those details in the carrier's real system. A provider-specific connector requires the carrier's TMS/ELD vendor, API documentation, and credentials.
