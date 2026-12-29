# AH Parcel Delivery

AH Parcel Delivery is a Next.js parcel-booking and delivery-operations app. It
includes a public landing page and booking flow, MongoDB-backed delivery
requests, a local-demo back office, rider profiles and delivery status updates.
Admins can choose direct delivery or hub sorting for pending jobs, track hub
receipts, assign final-delivery riders and reassign active jobs.
Riders can record kilometers for each completed route leg; the portal totals
those manually entered distances and the orders handled by the selected rider.

Customers can place one order for up to 20 recipients using a shared sender
and pickup address. Each recipient is tracked as an individual delivery and
can be paid for at checkout or marked pay-on-delivery. New demo bookings use a
₦5,000 fee per delivery; the checkout total includes only the sender-paid
deliveries. Riders can confirm pay-on-delivery cash collection or share a
payment link for an unpaid recipient delivery. The back office groups
deliveries by order and shows each delivery's payer and payment status.

For hub-sorting jobs in local development, set the route to “Bring to hub” and
select Yaba, Oshodi or Island before assigning a rider. The rider marks the
first leg received at the hub; an admin can then assign a rider for final
delivery.

## Local development

Requirements: Node.js/npm and a MongoDB database.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local `.env.local` file with your MongoDB connection string:

   ```text
   MONGODB_URI=mongodb://127.0.0.1:27017/ah_parcel_delivery
   MONGODB_DB_NAME=ah_parcel_delivery
   RIDER_PII_ENCRYPTION_KEY=<base64-encoded 32-byte key>
   ```

   `MONGODB_DB_NAME` selects the database explicitly, including when the
   connection URI does not include a database path. It defaults to
   `ah_parcel_delivery`.

   Generate the encryption key with
   `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.
   Keep this key in a secret manager, use the same key for each app instance,
   and back it up securely. Losing or changing it makes saved rider onboarding
   details and rider documents unreadable.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). The back office is at
   `/admin`, customer records at `/admin/customers`, and rider profile
   management at `/admin/riders`. The homepage header links to the back
   office. The rider portal at `/rider` is temporarily disabled.

## Access and demo-mode limitations

Admin API actions are available in development only; outside development,
they return 503 until authentication is configured. Rider authentication is
not enabled, and the rider portal and its operational APIs remain disabled.
Do not re-enable rider access until rider profiles are linked to users and
server-side rider ownership checks are implemented.

Checkout uses the backend's SeerBit integration, in every environment. The
payment page requests a link from `/api/delivery-bookings/payment/link` and
opens it; `/delivery-payment-complete` then confirms the payment through
`/api/delivery-bookings/payment/verify`. The order must exist in the backend's
database. Set `AH_BACKEND_URL` to use a different backend. Rider kilometers are manually entered per completed trip
leg; they are not GPS-tracked or independently verified. Guest bookings are
identified by an idempotency key
and are not associated with a customer login. The customer list combines
registered customer accounts from the `users` collection with delivery senders
and their order history. Both collections must be in the database selected by
`MONGODB_DB_NAME`.
Rider profiles are operational MongoDB records; creating one does not email an
invitation or create a login account.

Rider addresses, BVNs, NINs, proof-of-address documents and NIN slips are
encrypted with `RIDER_PII_ENCRYPTION_KEY` before they are saved. The admin
onboarding editor shows only the last four digits of saved BVN/NIN values. NIN
submission requires an accompanying slip. Submitted proof-of-address documents
and NIN slips are reviewed from **Requests → Approvals** in the admin back
office. Replacing a document sends it back to pending approval. Keep the local
demo private. Configure authentication and authorization before production.

## Production requirements

The rider portal is currently disabled in all environments.
Configure SeerBit on the backend, including its webhook and the return URL
`/delivery-payment-complete`.

Set `MONGODB_URI` and `MONGODB_DB_NAME` using the hosting platform's
secret/environment-variable manager. Set `MONGODB_DB_NAME` to the database
used by the auth backend (for this project, `ah_parcel_delivery`). Do not
commit the connection string. The app does not run destructive database
migrations.

## Useful commands

```bash
npm run dev
npm run build
npm start
```
