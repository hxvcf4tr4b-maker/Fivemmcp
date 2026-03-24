export function generateInventoryTable(framework: 'esx' | 'qbcore' | 'generic'): string {
  if (framework === 'qbcore') {
    return `
CREATE TABLE IF NOT EXISTS \`ox_inventory\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`owner\` VARCHAR(60) DEFAULT NULL,
  \`name\` VARCHAR(60) NOT NULL,
  \`data\` MEDIUMTEXT NOT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`owner\` (\`owner\`, \`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
  }

  return `
CREATE TABLE IF NOT EXISTS \`items\` (
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) NOT NULL,
  \`weight\` INT(11) NOT NULL DEFAULT 0,
  \`rare\` TINYINT(4) NOT NULL DEFAULT 0,
  \`can_remove\` TINYINT(4) NOT NULL DEFAULT 1,
  PRIMARY KEY (\`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`user_inventory\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`identifier\` VARCHAR(60) NOT NULL,
  \`item\` VARCHAR(50) NOT NULL,
  \`count\` INT(11) NOT NULL DEFAULT 1,
  \`metadata\` TEXT DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`identifier\` (\`identifier\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO \`items\` (\`name\`, \`label\`, \`weight\`, \`rare\`, \`can_remove\`) VALUES
('water', 'Water Bottle', 500, 0, 1),
('bread', 'Bread', 200, 0, 1),
('bandage', 'Bandage', 100, 0, 1),
('lockpick', 'Lockpick', 50, 1, 1),
('phone', 'Phone', 300, 0, 0),
('id_card', 'ID Card', 100, 0, 0),
('driver_license', 'Driver License', 100, 0, 0),
('weapon_pistol', 'Pistol', 1000, 1, 1),
('ammo_9', '9mm Ammo', 50, 0, 1);
`.trim();
}

export function generateGangsTable(framework: 'esx' | 'qbcore' | 'generic'): string {
  return `
CREATE TABLE IF NOT EXISTS \`gangs\` (
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (\`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`gang_grades\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`gang_name\` VARCHAR(50) DEFAULT NULL,
  \`grade\` INT(11) NOT NULL,
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`gang_name\` (\`gang_name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO \`gangs\` (\`name\`, \`label\`) VALUES
('none', 'No Gang'),
('vagos', 'Vagos'),
('ballas', 'Ballas');

INSERT IGNORE INTO \`gang_grades\` (\`gang_name\`, \`grade\`, \`name\`, \`label\`) VALUES
('none', 0, 'none', 'No Gang'),
('vagos', 0, 'recruit', 'Recruit'),
('vagos', 1, 'lieutenant', 'Lieutenant'),
('vagos', 2, 'boss', 'Boss');
`.trim();
}

export function generateBankAccountsTable(): string {
  return `
CREATE TABLE IF NOT EXISTS \`bank_accounts\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) NOT NULL,
  \`type\` ENUM('shared', 'personal') NOT NULL DEFAULT 'shared',
  \`balance\` INT(11) NOT NULL DEFAULT 0,
  \`owner\` VARCHAR(60) DEFAULT NULL,
  \`group\` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`name\` (\`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
}

export function generateLicensesTable(): string {
  return `
CREATE TABLE IF NOT EXISTS \`user_licenses\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`type\` VARCHAR(60) NOT NULL,
  \`owner\` VARCHAR(60) NOT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`owner\` (\`owner\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO \`user_licenses\` (\`type\`, \`owner\`) VALUES
-- Seed example licenses here
('driver', 'license:PLACEHOLDER');
`.trim();
}

export function generatePropertiesTable(): string {
  return `
CREATE TABLE IF NOT EXISTS \`properties\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`name\` VARCHAR(100) NOT NULL,
  \`label\` VARCHAR(100) DEFAULT NULL,
  \`price\` INT(11) NOT NULL DEFAULT 0,
  \`owner\` VARCHAR(60) DEFAULT NULL,
  \`tier\` INT(11) NOT NULL DEFAULT 1,
  \`coords\` TEXT DEFAULT NULL,
  \`garage\` TEXT DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`name\` (\`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
}

export function generatePhoneTable(): string {
  return `
CREATE TABLE IF NOT EXISTS \`phone_messages\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`conversationId\` VARCHAR(100) DEFAULT NULL,
  \`message\` TEXT DEFAULT NULL,
  \`identifier\` VARCHAR(60) DEFAULT NULL,
  \`is_sender\` TINYINT(4) DEFAULT NULL,
  \`createdAt\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`phone_contacts\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`identifier\` VARCHAR(60) NOT NULL,
  \`name\` VARCHAR(100) NOT NULL,
  \`number\` VARCHAR(20) NOT NULL,
  \`iban\` VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
}
