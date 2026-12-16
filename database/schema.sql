-- CoinConnect schema (generated from migrations V1-V5)
CREATE DATABASE IF NOT EXISTS coinconnect; USE coinconnect;

-- migrations/V1__create_users.sql
CREATE TABLE IF NOT EXISTS roles (
  id   BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS users (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at DATETIME(6),
  updated_at DATETIME(6)
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL,
  role_id BIGINT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id),
  CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles (id)
);

-- migrations/V2__create_campaigns.sql
CREATE TABLE IF NOT EXISTS campaigns (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200)  NOT NULL,
  description   TEXT          NOT NULL,
  target_amount DECIMAL(12,2) NOT NULL,
  raised_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  image_url     VARCHAR(500),
  start_date    DATE,
  end_date      DATE,
  status        VARCHAR(30)   NOT NULL DEFAULT 'ACTIVE',
  creator_id    BIGINT        NOT NULL,
  created_at    DATETIME(6),
  CONSTRAINT fk_campaign_creator FOREIGN KEY (creator_id) REFERENCES users (id),
  INDEX idx_campaign_status (status),
  INDEX idx_campaign_creator (creator_id)
);

-- migrations/V3__create_donations.sql
CREATE TABLE IF NOT EXISTS donations (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  amount      DECIMAL(12,2) NOT NULL,
  donor_id    BIGINT        NOT NULL,
  campaign_id BIGINT        NOT NULL,
  status      VARCHAR(30)   NOT NULL DEFAULT 'PENDING',
  donated_at  DATETIME(6),
  CONSTRAINT fk_donation_donor    FOREIGN KEY (donor_id)    REFERENCES users (id),
  CONSTRAINT fk_donation_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
  INDEX idx_donation_donor (donor_id),
  INDEX idx_donation_campaign (campaign_id)
);

-- migrations/V4__create_expenses.sql
CREATE TABLE IF NOT EXISTS expenses (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  campaign_id BIGINT        NOT NULL,
  amount      DECIMAL(12,2) NOT NULL,
  description TEXT          NOT NULL,
  receipt_url VARCHAR(500),
  created_by  BIGINT        NOT NULL,
  created_at  DATETIME(6),
  CONSTRAINT fk_expense_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns (id),
  CONSTRAINT fk_expense_user     FOREIGN KEY (created_by)  REFERENCES users (id),
  INDEX idx_expense_campaign (campaign_id)
);

-- migrations/V5__create_transactions.sql
CREATE TABLE IF NOT EXISTS transactions (
  id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
  transaction_reference VARCHAR(100) NOT NULL UNIQUE,
  donation_id           BIGINT        NOT NULL,
  amount                DECIMAL(12,2) NOT NULL,
  transaction_type      VARCHAR(30)   NOT NULL DEFAULT 'CREDIT',
  status                VARCHAR(30)   NOT NULL DEFAULT 'PENDING',
  created_at            DATETIME(6),
  CONSTRAINT fk_transaction_donation FOREIGN KEY (donation_id) REFERENCES donations (id)
);
