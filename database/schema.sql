CREATE DATABASE IF NOT EXISTS gestao_producao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestao_producao;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  identifier VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Registro central de sincronização. O payload JSON permite evoluir as entidades
-- sem quebrar versões antigas do aplicativo. Cada linha pertence a uma usuária.
CREATE TABLE IF NOT EXISTS sync_records (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  entity VARCHAR(40) NOT NULL,
  entity_id VARCHAR(80) NOT NULL,
  payload JSON NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  deleted_at DATETIME(3) NULL,
  version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_entity_record (user_id, entity, entity_id),
  KEY idx_user_updated (user_id, updated_at),
  CONSTRAINT fk_sync_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
