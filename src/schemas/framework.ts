import { z } from 'zod';

export const GenerateEsxScriptSchema = z.object({
  scriptType: z.enum(['client', 'server']).describe('Script side to generate'),
  feature: z
    .enum([
      'job_check',
      'inventory_item',
      'player_data',
      'notification',
      'progress_bar',
      'menu',
      'vehicle_spawn',
    ])
    .describe('ESX feature to scaffold'),
  resourceName: z.string().describe('Name of the resource this script belongs to'),
});

export const GenerateQbCoreScriptSchema = z.object({
  scriptType: z.enum(['client', 'server']).describe('Script side to generate'),
  feature: z
    .enum([
      'job_check',
      'inventory_item',
      'player_data',
      'notification',
      'progress_bar',
      'menu',
      'vehicle_spawn',
    ])
    .describe('QBCore feature to scaffold'),
  resourceName: z.string().describe('Name of the resource this script belongs to'),
});

export const CreateNuiFrameSchema = z.object({
  resourcePath: z.string().describe('Absolute path to the resource directory'),
  resourceName: z.string().describe('Resource name (used in NUI callbacks)'),
  title: z.string().default('FiveM UI').describe('HTML page title'),
  includeCloseButton: z.boolean().default(true).describe('Add a close button to the UI'),
});

export const ValidateManifestSchema = z.object({
  resourcePath: z
    .string()
    .optional()
    .describe('Absolute path to resource directory (used to check file existence)'),
  manifestContent: z
    .string()
    .optional()
    .describe('Raw fxmanifest.lua content to validate (alternative to resourcePath)'),
});

export const GetNativeInfoSchema = z.object({
  query: z
    .string()
    .describe('Native name (e.g. GET_PLAYER_PED) or hash (e.g. 0x43A66C31C68491C0)'),
});

export type GenerateEsxScriptInput = z.infer<typeof GenerateEsxScriptSchema>;
export type GenerateQbCoreScriptInput = z.infer<typeof GenerateQbCoreScriptSchema>;
export type CreateNuiFrameInput = z.infer<typeof CreateNuiFrameSchema>;
export type ValidateManifestInput = z.infer<typeof ValidateManifestSchema>;
export type GetNativeInfoInput = z.infer<typeof GetNativeInfoSchema>;
