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
