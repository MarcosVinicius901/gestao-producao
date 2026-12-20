-- Gestão da Produção: esquema MySQL (gerado a partir de src/models). O servidor já cria isto sozinho ao iniciar (AUTO_MIGRATE=true).
CREATE DATABASE IF NOT EXISTS gestao_producao CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestao_producao;

CREATE TABLE IF NOT EXISTS `users` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `email` VARCHAR(190) NULL,
  `password_hash` VARCHAR(100) NOT NULL,
  `photo` MEDIUMTEXT NULL,
  `kind` VARCHAR(40) NULL,
  `produces` VARCHAR(255) NULL,
  `business_name` VARCHAR(160) NULL,
  `community` VARCHAR(160) NULL,
  `city` VARCHAR(120) NULL,
  `state` VARCHAR(2) NULL,
  `accepted_terms_at` BIGINT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` CHAR(36) NOT NULL,
  `code_hash` VARCHAR(100) NOT NULL,
  `expires_at` BIGINT NOT NULL,
  `used` TINYINT NOT NULL DEFAULT 0,
  `attempts` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_resets_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `type` VARCHAR(40) NULL,
  `unit` VARCHAR(20) NOT NULL DEFAULT 'un',
  `price` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `cost` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `min_stock` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `photo` MEDIUMTEXT NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_products_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `raw_materials` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `unit` VARCHAR(20) NOT NULL DEFAULT 'un',
  `price` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `min_stock` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `supplier_id` CHAR(36) NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_raw_materials_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `customers` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `place` VARCHAR(160) NULL,
  `note` VARCHAR(500) NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_customers_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `sells` VARCHAR(255) NULL,
  `place` VARCHAR(160) NULL,
  `note` VARCHAR(500) NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_suppliers_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sales` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `number` INT NOT NULL DEFAULT 0,
  `customer_id` CHAR(36) NULL,
  `customer_name` VARCHAR(160) NULL,
  `payment_method` VARCHAR(20) NOT NULL DEFAULT 'dinheiro',
  `total` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL DEFAULT 'realizada',
  `sold_at` BIGINT NOT NULL DEFAULT 0,
  `due_date` BIGINT NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_sales_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sale_items` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `sale_id` CHAR(36) NOT NULL,
  `product_id` CHAR(36) NULL,
  `name` VARCHAR(160) NOT NULL,
  `unit` VARCHAR(20) NULL,
  `qty` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `unit_price` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_sale_items_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `stock_movements` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `item_type` VARCHAR(10) NOT NULL,
  `item_id` CHAR(36) NOT NULL,
  `item_name` VARCHAR(160) NULL,
  `qty` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `reason` VARCHAR(30) NOT NULL,
  `moved_at` BIGINT NOT NULL DEFAULT 0,
  `ref_id` CHAR(36) NULL,
  `note` VARCHAR(255) NULL,
  `unit_cost` DECIMAL(14,2) NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_stock_movements_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `productions` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `product_id` CHAR(36) NOT NULL,
  `product_name` VARCHAR(160) NULL,
  `qty` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `produced_at` BIGINT NOT NULL DEFAULT 0,
  `total_cost` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_productions_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `production_items` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `production_id` CHAR(36) NOT NULL,
  `raw_material_id` CHAR(36) NOT NULL,
  `name` VARCHAR(160) NULL,
  `qty` DECIMAL(14,3) NOT NULL DEFAULT 0,
  `cost` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_production_items_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `transactions` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `type` VARCHAR(10) NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL DEFAULT 0,
  `category` VARCHAR(40) NULL,
  `description` VARCHAR(255) NULL,
  `date` BIGINT NOT NULL DEFAULT 0,
  `payment_method` VARCHAR(20) NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'pago',
  `due_date` BIGINT NULL,
  `paid_at` BIGINT NULL,
  `sale_id` CHAR(36) NULL,
  `customer_id` CHAR(36) NULL,
  `counterpart` VARCHAR(160) NULL,
  `created_at` BIGINT NOT NULL DEFAULT 0,
  `updated_at` BIGINT NOT NULL DEFAULT 0,
  `deleted` TINYINT NOT NULL DEFAULT 0,
  `synced_at` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`user_id`, `id`),
  KEY `idx_transactions_sync` (`user_id`, `synced_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS company_state (
  user_id CHAR(36) PRIMARY KEY,
  revision BIGINT UNSIGNED NOT NULL,
  payload JSON NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
