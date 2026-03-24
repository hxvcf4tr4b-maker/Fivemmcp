export function generateJobsTable(framework: 'esx' | 'qbcore' | 'generic'): string {
  return `
CREATE TABLE IF NOT EXISTS \`jobs\` (
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (\`name\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS \`job_grades\` (
  \`id\` INT(11) NOT NULL AUTO_INCREMENT,
  \`job_name\` VARCHAR(50) DEFAULT NULL,
  \`grade\` INT(11) NOT NULL,
  \`name\` VARCHAR(50) NOT NULL,
  \`label\` VARCHAR(50) NOT NULL,
  \`salary\` INT(11) NOT NULL DEFAULT 0,
  \`skin_male\` LONGTEXT DEFAULT NULL,
  \`skin_female\` LONGTEXT DEFAULT NULL,
  PRIMARY KEY (\`id\`),
  KEY \`job_name\` (\`job_name\`),
  CONSTRAINT \`job_grades_ibfk_1\` FOREIGN KEY (\`job_name\`) REFERENCES \`jobs\` (\`name\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO \`jobs\` (\`name\`, \`label\`) VALUES
('unemployed', 'Unemployed'),
('police', 'Los Santos Police Department'),
('ambulance', 'Emergency Medical Services'),
('mechanic', 'Mechanic');

INSERT IGNORE INTO \`job_grades\` (\`job_name\`, \`grade\`, \`name\`, \`label\`, \`salary\`) VALUES
('unemployed', 0, 'unemployed', 'Unemployed', 0),
('police', 0, 'cadet', 'Cadet', 2000),
('police', 1, 'officer', 'Officer', 3000),
('police', 2, 'sergeant', 'Sergeant', 4000),
('police', 3, 'lieutenant', 'Lieutenant', 5000),
('police', 4, 'chief', 'Chief of Police', 7000),
('ambulance', 0, 'recruit', 'Recruit', 2000),
('ambulance', 1, 'emt', 'EMT', 3000),
('ambulance', 2, 'paramedic', 'Paramedic', 4500),
('ambulance', 3, 'doctor', 'Doctor', 6000),
('mechanic', 0, 'trainee', 'Trainee', 1500),
('mechanic', 1, 'mechanic', 'Mechanic', 2500),
('mechanic', 2, 'master', 'Master Mechanic', 4000);
`.trim();
}
