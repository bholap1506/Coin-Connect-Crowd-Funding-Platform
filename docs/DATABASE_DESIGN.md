# Database design (MySQL)

Tables: `users`, `roles`, `user_roles`, `campaigns`, `donations`, `transactions`, `expenses`.

```
users 1--* campaigns (creator_id)
users *--* roles via user_roles
users 1--* donations (donor_id)
campaigns 1--* donations (campaign_id)
donations 1--1 transactions (donation_id, transaction_reference UNIQUE)
campaigns 1--* expenses (campaign_id), users 1--* expenses (created_by)
```

- Money is `DECIMAL(12,2)` / `BigDecimal`, never floating point.
- Unique: `users.email`, `transactions.transaction_reference`, `roles.name`.
- Indexes: campaign status and creator, donation donor and campaign, expense campaign.
- Enums are stored as strings (`ACTIVE`, `SUCCESS`, `CREDIT`...).

`database/migrations/V1..V5` are ready for Flyway or Liquibase. `schema.sql` is those files concatenated. In development Hibernate `ddl-auto=update` creates the same tables; in production set `DDL_AUTO=validate` and use migrations.
