-- Roles are also seeded by the application on startup; run this only if you manage the schema yourself.
USE coinconnect;
INSERT IGNORE INTO roles (name) VALUES ('USER'), ('CAMPAIGN_CREATOR'), ('ADMIN');
