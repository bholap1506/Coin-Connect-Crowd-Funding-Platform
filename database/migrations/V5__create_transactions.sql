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
