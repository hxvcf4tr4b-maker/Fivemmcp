export function generatePlayersTable(framework: 'esx' | 'qbcore' | 'generic'): string {
  if (framework === 'qbcore') {
    return `
CREATE TABLE IF NOT EXISTS \`players\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`citizenid\` VARCHAR(50) NOT NULL,
  \`name\` TEXT DEFAULT NULL,
  \`money\` LONGTEXT DEFAULT NULL,
  \`charinfo\` TEXT DEFAULT NULL,
  \`job\` TEXT DEFAULT NULL,
  \`gang\` TEXT DEFAULT NULL,
  \`position\` TEXT DEFAULT NULL,
  \`metadata\` TEXT DEFAULT NULL,
  \`inventory\` LONGTEXT DEFAULT NULL,
  \`last_updated\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`citizenid\` (\`citizenid\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
  }

  // ESX / generic
  return `
CREATE TABLE IF NOT EXISTS \`users\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`identifier\` VARCHAR(60) NOT NULL,
  \`group\` VARCHAR(50) NOT NULL DEFAULT 'user',
  \`money\` INT(11) NOT NULL DEFAULT 5000,
  \`bank\` INT(11) NOT NULL DEFAULT 25000,
  \`dirty_money\` INT(11) NOT NULL DEFAULT 0,
  \`job\` VARCHAR(50) NOT NULL DEFAULT 'unemployed',
  \`job_grade\` INT(11) NOT NULL DEFAULT 0,
  \`loadout\` LONGTEXT DEFAULT NULL,
  \`position\` VARCHAR(36) DEFAULT NULL,
  \`metadata\` LONGTEXT DEFAULT NULL,
  \`firstname\` VARCHAR(50) DEFAULT NULL,
  \`lastname\` VARCHAR(50) DEFAULT NULL,
  \`dateofbirth\` VARCHAR(20) DEFAULT NULL,
  \`sex\` VARCHAR(10) DEFAULT NULL,
  \`height\` INT(11) DEFAULT NULL,
  \`last_login\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`identifier\` (\`identifier\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
}
