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
