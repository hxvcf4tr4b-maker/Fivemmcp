export function generateVehiclesTable(framework: 'esx' | 'qbcore' | 'generic'): string {
  if (framework === 'qbcore') {
    return `
CREATE TABLE IF NOT EXISTS \`player_vehicles\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`license\` VARCHAR(50) DEFAULT NULL,
  \`citizenid\` VARCHAR(50) DEFAULT NULL,
  \`vehicle\` TEXT DEFAULT NULL,
  \`hash\` VARCHAR(200) DEFAULT NULL,
  \`mods\` TEXT DEFAULT NULL,
  \`plate\` VARCHAR(15) NOT NULL,
  \`fakeplate\` VARCHAR(15) DEFAULT NULL,
  \`garage\` VARCHAR(50) DEFAULT NULL,
  \`fuel\` INT(11) NOT NULL DEFAULT 100,
  \`engine\` FLOAT NOT NULL DEFAULT 1000.0,
  \`body\` FLOAT NOT NULL DEFAULT 1000.0,
  \`state\` INT(11) NOT NULL DEFAULT 1,
  \`depotprice\` INT(11) NOT NULL DEFAULT 0,
  \`drivingdistance\` INT(11) DEFAULT NULL,
  \`status\` TEXT DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`plate\` (\`plate\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
  }

  // ESX / generic
  return `
CREATE TABLE IF NOT EXISTS \`owned_vehicles\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`owner\` VARCHAR(60) NOT NULL,
  \`plate\` VARCHAR(15) NOT NULL,
  \`vehicle\` LONGTEXT DEFAULT NULL,
  \`type\` VARCHAR(20) NOT NULL DEFAULT 'car',
  \`job\` VARCHAR(50) DEFAULT NULL,
  \`stored\` TINYINT(4) NOT NULL DEFAULT 1,
  \`parking\` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`plate\` (\`plate\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`.trim();
}
