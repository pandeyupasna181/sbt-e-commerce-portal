ALTER TABLE users ADD COLUMN emailVerifiedAt timestamp NULL, ADD COLUMN mfaEnabled boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS authSessions (
  id varchar(36) PRIMARY KEY, userId int NOT NULL, tokenHash varchar(64) NOT NULL UNIQUE,
  createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, lastUsedAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expiresAt timestamp NOT NULL, revokedAt timestamp NULL, userAgent varchar(500) NULL, ipAddress varchar(64) NULL,
  INDEX idx_session_user (userId), INDEX idx_session_expiry (expiresAt),
  CONSTRAINT fk_session_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS emailVerificationTokens (
  id varchar(36) PRIMARY KEY, userId int NOT NULL, tokenHash varchar(64) NOT NULL UNIQUE,
  expiresAt timestamp NOT NULL, usedAt timestamp NULL, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email_verification_user (userId), CONSTRAINT fk_email_verification_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS passwordResetTokens (
  id varchar(36) PRIMARY KEY, userId int NOT NULL, tokenHash varchar(64) NOT NULL UNIQUE,
  expiresAt timestamp NOT NULL, usedAt timestamp NULL, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_password_reset_user (userId), CONSTRAINT fk_password_reset_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS otpChallenges (
  id varchar(36) PRIMARY KEY, userId int NOT NULL, channel varchar(32) NOT NULL, codeHash varchar(64) NOT NULL,
  attempts int NOT NULL DEFAULT 0, expiresAt timestamp NOT NULL, consumedAt timestamp NULL, createdAt timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_otp_user (userId), CONSTRAINT fk_otp_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);
