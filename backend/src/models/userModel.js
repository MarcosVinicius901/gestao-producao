export const USERS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\` CHAR(36) NOT NULL,
  \`name\` VARCHAR(160) NOT NULL,
  \`phone\` VARCHAR(30) NULL,
  \`email\` VARCHAR(190) NULL,
  \`password_hash\` VARCHAR(100) NOT NULL,
  \`photo\` MEDIUMTEXT NULL,
  \`kind\` VARCHAR(40) NULL,
  \`produces\` VARCHAR(255) NULL,
  \`business_name\` VARCHAR(160) NULL,
  \`community\` VARCHAR(160) NULL,
  \`city\` VARCHAR(120) NULL,
  \`state\` VARCHAR(2) NULL,
  \`accepted_terms_at\` BIGINT NULL,
  \`created_at\` BIGINT NOT NULL,
  \`updated_at\` BIGINT NOT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`uq_users_phone\` (\`phone\`),
  UNIQUE KEY \`uq_users_email\` (\`email\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

export const PASSWORD_RESETS_TABLE_SQL = `CREATE TABLE IF NOT EXISTS \`password_resets\` (
  \`id\` BIGINT NOT NULL AUTO_INCREMENT,
  \`user_id\` CHAR(36) NOT NULL,
  \`code_hash\` VARCHAR(100) NOT NULL,
  \`expires_at\` BIGINT NOT NULL,
  \`used\` TINYINT NOT NULL DEFAULT 0,
  \`attempts\` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (\`id\`),
  KEY \`idx_resets_user\` (\`user_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

/** Campos do perfil que o app pode editar. */
export const PROFILE_FIELDS = [
  'name', 'phone', 'email', 'photo', 'kind', 'produces', 'business_name', 'community', 'city', 'state',
];

export const toPublicUser = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  email: row.email,
  photo: row.photo,
  kind: row.kind,
  produces: row.produces ? row.produces.split(',').filter(Boolean) : [],
  business_name: row.business_name,
  community: row.community,
  city: row.city,
  state: row.state,
});
