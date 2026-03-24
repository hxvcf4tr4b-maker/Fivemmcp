import { z } from 'zod';

export const CreateServerConfigSchema = z.object({
  serverName: z.string().describe('Server display name'),
  maxPlayers: z.number().int().min(1).max(1024).default(32).describe('Max player count'),
  licenseKey: z
    .string()
    .optional()
    .describe('FiveM license key from keymaster.fivem.net'),
  onesyncMode: z
    .enum(['off', 'legacy', 'infinity'])
    .default('legacy')
    .describe('OneSync mode'),
  framework: z
    .enum(['none', 'esx', 'qbcore'])
    .default('none')
    .describe('Framework to pre-configure'),
  steamApiKey: z.string().optional().describe('Steam Web API key'),
  mysqlConnectionString: z
    .string()
    .optional()
    .describe('MySQL connection string for oxmysql/mysql-async'),
  additionalResources: z
    .array(z.string())
    .default([])
    .describe('Additional resource names to ensure on startup'),
});

export const AddConvarsSchema = z.object({
  configPath: z.string().describe('Absolute path to server.cfg'),
  convars: z
    .array(
      z.object({
        key: z.string(),
        value: z.string(),
        isConvarReplicate: z
          .boolean()
          .default(false)
          .describe('setr (replicate to clients) vs set'),
      })
    )
    .min(1)
    .describe('Convars to add'),
});

export const GenerateDatabaseSchemaSchema = z.object({
  tables: z
    .array(
      z.enum([
        'players',
        'vehicles',
        'jobs',
        'gangs',
        'inventory',
        'properties',
        'bank_accounts',
        'licenses',
        'phone',
      ])
    )
    .min(1)
    .describe('Tables to generate'),
  framework: z
    .enum(['esx', 'qbcore', 'generic'])
    .default('generic')
    .describe('Framework variant for the tables'),
  databaseName: z.string().default('fivem').describe('Database name for CREATE DATABASE statement'),
});

export type CreateServerConfigInput = z.infer<typeof CreateServerConfigSchema>;
export type AddConvarsInput = z.infer<typeof AddConvarsSchema>;
export type GenerateDatabaseSchemaInput = z.infer<typeof GenerateDatabaseSchemaSchema>;
