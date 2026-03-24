import { z } from 'zod';

export const CreateResourceSchema = z.object({
  name: z.string().min(1).describe('Resource folder name (e.g. "my-garage")'),
  basePath: z.string().describe('Absolute path to server resources/ directory'),
  framework: z.enum(['none', 'esx', 'qbcore']).default('none').describe('Framework to use'),
  includeClient: z.boolean().default(true).describe('Generate client.lua'),
  includeServer: z.boolean().default(true).describe('Generate server.lua'),
  includeShared: z.boolean().default(false).describe('Generate shared.lua'),
  description: z.string().optional().describe('Human-readable resource description'),
  author: z.string().optional().describe('Author name'),
  version: z.string().default('1.0.0').describe('Resource version'),
});

export const AddScriptSchema = z.object({
  resourcePath: z.string().describe('Absolute path to the resource directory'),
  scriptType: z.enum(['client', 'server', 'shared']).describe('Script side'),
  fileName: z.string().describe('File name including extension, e.g. "client.lua"'),
  content: z.string().optional().describe('Script content; if omitted, a starter template is used'),
});

export const ListResourcesSchema = z.object({
  serverPath: z.string().describe('Absolute path to server root or resources/ directory'),
});

export const GetResourceInfoSchema = z.object({
  resourcePath: z.string().describe('Absolute path to the resource directory'),
});

export type CreateResourceInput = z.infer<typeof CreateResourceSchema>;
export type AddScriptInput = z.infer<typeof AddScriptSchema>;
export type ListResourcesInput = z.infer<typeof ListResourcesSchema>;
export type GetResourceInfoInput = z.infer<typeof GetResourceInfoSchema>;
