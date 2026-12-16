# REST API

Base URL `http://localhost:8080`. Send `Authorization: Bearer <token>` where Auth = yes.
Errors: `{ timestamp, status, error, message, fieldErrors? }`.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | no | Register (`name,email,password,asCreator`) |
| POST | /api/auth/login | no | Login, returns `{token,user}` |
| GET | /api/auth/me | yes | Current user |
| GET | /api/users/profile | yes | Current user profile |
| GET | /api/campaigns?q=&status= | no | List/search campaigns |
| GET | /api/campaigns/{id} | no | Campaign details with raised, spent, remaining |
| GET | /api/campaigns/my | yes | My campaigns |
| POST | /api/campaigns | creator/admin | Create |
| PUT | /api/campaigns/{id} | owner/admin | Update |
| PUT | /api/campaigns/{id}/close | owner/admin | Close to new donations |
| DELETE | /api/campaigns/{id} | owner/admin | Delete (only when it has no donations) |
| POST | /api/donations | yes | Donate (`campaignId, amount, paymentReference?`) |
| GET | /api/donations/{id} | donor/owner/admin | Donation details |
| GET | /api/donations/my | yes | My donations |
| GET | /api/donations/campaign/{id} | owner/admin | Campaign donations |
| POST | /api/expenses | owner/admin | Record expense |
| GET | /api/expenses/campaign/{id} | no | Public expense list |
| PUT | /api/expenses/{id} | owner/admin | Update expense |
| DELETE | /api/expenses/{id} | owner/admin | Delete expense |
| GET | /api/transactions/my | yes | My transactions |
| GET | /api/transactions/{id} | donor/owner/admin | Transaction details |
| GET | /api/transactions/campaign/{id} | owner/admin | Campaign transaction history |
| GET | /api/admin/users | admin | List users |
| GET | /api/admin/campaigns | admin | All campaigns |
| PUT | /api/admin/campaigns/{id}/status | admin | Set status (`{status}`) |
| GET | /api/admin/transactions | admin | All transactions |
| GET | /api/admin/stats | admin | Platform statistics |
