-- ============================================================
--  Store Rating Platform - MySQL schema
--  Design notes:
--   * 3NF: no derived/duplicated data is stored. The average
--     rating of a store is always computed with AVG() so it can
--     never drift out of sync with the ratings table.
--   * One row per (user, store) in `ratings` is enforced by a
--     UNIQUE key, so "submit" and "modify" are the same operation
--     (an UPSERT). This makes double-rating impossible at the DB
--     level, not just in application code.
--   * ON DELETE CASCADE keeps the data clean when a user or a
--     store is removed.
--   * Indexes are added on every column we filter or sort by.
-- ============================================================

CREATE DATABASE IF NOT EXISTS storerate
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE storerate;

-- ------------------------------------------------------------
-- users : one table for every role (single login system)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(60)  NOT NULL,
  email         VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  address       VARCHAR(400) NULL,
  role          ENUM('ADMIN', 'USER', 'OWNER') NOT NULL DEFAULT 'USER',
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_name (name),
  KEY idx_users_role (role)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- stores : owner_id links a store to its Store Owner account
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stores (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(60)  NOT NULL,
  email      VARCHAR(255) NOT NULL,
  address    VARCHAR(400) NULL,
  owner_id   INT UNSIGNED NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                          ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_stores_email (email),
  KEY idx_stores_name (name),
  KEY idx_stores_owner (owner_id),
  CONSTRAINT fk_stores_owner
    FOREIGN KEY (owner_id) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- ratings : 1..5, exactly one per (user, store)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ratings (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  store_id   INT UNSIGNED NOT NULL,
  rating     TINYINT UNSIGNED NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                          ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rating_user_store (user_id, store_id),
  KEY idx_ratings_store (store_id),
  CONSTRAINT fk_ratings_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_store
    FOREIGN KEY (store_id) REFERENCES stores (id) ON DELETE CASCADE,
  CONSTRAINT chk_rating_range CHECK (rating BETWEEN 1 AND 5)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- Convenience view: store with its live average rating
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW store_ratings_view AS
SELECT
  s.id,
  s.name,
  s.email,
  s.address,
  s.owner_id,
  ROUND(AVG(r.rating), 2) AS average_rating,
  COUNT(r.id)             AS total_ratings
FROM stores s
LEFT JOIN ratings r ON r.store_id = s.id
GROUP BY s.id;
