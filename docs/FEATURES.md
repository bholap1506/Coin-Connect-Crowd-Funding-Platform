# Features

- **Users**: register, login, BCrypt passwords, JWT, three roles, profile page.
- **Campaigns**: create, edit, close, delete (when empty), search and filter, progress and days left.
- **Donations**: validated, idempotent, row-locked; failed payments never change totals; history per donor.
- **Transparency**: every campaign shows Raised, Spent, Remaining and a public expense list with receipts; owners also see donations received.
- **Admin**: platform stats, change any campaign status, view all users and transactions.

## Not included
- A real payment gateway. `SimulatedPaymentGateway` approves every payment; implement `PaymentGateway` with Razorpay or Stripe and confirm payments server-side or by signed webhook.
- Image upload (campaigns use an image URL).
