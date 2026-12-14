# Mewati Ghee

Next.js + TypeScript shop with a MongoDB database, an admin panel and Razorpay.

## Run it

1. Install Node.js 22 or newer.
2. `npm install`
3. Copy `.env.example` to `.env.local` and fill it in.
4. `npm run dev`, then open http://localhost:3000. The admin panel is at `/admin`.

For the live site use `npm run build` and `npm start`.

## Orders on WhatsApp

Enter your number under Admin > Settings. Each order is saved in the database, then the customer is sent to your WhatsApp with the order already typed in.

## Turn on Razorpay (off for now)

1. Set `RAZORPAY_ENABLED=true`, and put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env.local`.
2. In the Razorpay dashboard add a webhook: `https://YOUR-DOMAIN/api/razorpay/webhook`, with the events `payment.captured` and `order.paid`.
3. Put the webhook secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Restart the site. "Pay Online Now" then appears at checkout.

## Going live

- Set every value from `.env.example` on the host, with `NEXT_PUBLIC_SITE_URL` as your real `https://` address.
- Allow the host's IP address in MongoDB Atlas under Network Access.
- Use a strong `ADMIN_PASSWORD` and a new `SESSION_SECRET`.
# deshi-ghee
