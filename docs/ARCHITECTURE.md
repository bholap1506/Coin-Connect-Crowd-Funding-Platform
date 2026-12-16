# Architecture

```
React (Axios, JWT in Authorization header)
  -> Spring Security filter chain (JwtAuthenticationFilter, RBAC)
  -> Controllers -> Services -> Repositories (Spring Data JPA)
  -> MySQL
```

## Backend layers
| Layer | Package | Role |
|---|---|---|
| Controller | `controller` | HTTP in/out, validation (`@Valid`) |
| Service | `service` | Business rules, ownership checks, `@Transactional` |
| Repository | `repository` | Queries; `findByIdForUpdate` takes a row lock on campaigns |
| Entity | `entity` | JPA mapping |
| DTO / Mapper | `dto`, `mapper` | API contracts (Java records); entity-to-response mapping |
| Security | `security`, `config` | JWT creation/validation, user details, filter chain, CORS |
| Exception | `exception` | `GlobalExceptionHandler` returns one consistent JSON error shape |

## Donation flow (`DonationService.donate`)
1. If `paymentReference` already exists, return the original donation (idempotent, no double credit).
2. Lock the campaign row; require status ACTIVE and end date not passed.
3. Charge through `PaymentGateway`.
4. Save donation and transaction with the same status (SUCCESS or FAILED).
5. Only on SUCCESS add to `raisedAmount`; mark COMPLETED when the target is reached.
All of it runs in one database transaction.

## Expense rule
`remaining = raisedAmount - sum(expenses)`. An expense that would push spending above what was raised is rejected.

## Security notes
- Passwords: BCrypt. Tokens: HS256 JWT, 24 h.
- Roles: `USER`, `CAMPAIGN_CREATOR`, `ADMIN`. Role checks use `@PreAuthorize`; ownership is checked separately in services so a creator cannot edit someone else's campaign.
- Public routes: register, login, list/read campaigns, read a campaign's expenses.
- The token is kept in `localStorage` for simplicity. For stricter XSS protection switch to an httpOnly cookie.
