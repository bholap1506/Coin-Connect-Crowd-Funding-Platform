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
