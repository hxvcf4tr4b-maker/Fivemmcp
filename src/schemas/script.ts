import { z } from 'zod';

export const GenerateLuaScriptSchema = z.object({
  scriptType: z.enum(['client', 'server', 'shared']).describe('Script side'),
  framework: z.enum(['none', 'esx', 'qbcore']).default('none').describe('Framework to target'),
  features: z
    .array(z.enum(['events', 'commands', 'exports', 'callbacks', 'nui', 'database']))
    .default([])
    .describe('Features to include in the generated script'),
  resourceName: z.string().optional().describe('Name of the resource this script belongs to'),
});

export const GenerateEventHandlerSchema = z.object({
  eventName: z.string().describe('The event name, e.g. "onPlayerLoaded"'),
  side: z.enum(['client', 'server']).describe('Script side that handles the event'),
  isNetworked: z
    .boolean()
    .default(false)
    .describe('TriggerNetEvent (cross-boundary) vs TriggerEvent (local)'),
  parameters: z
    .array(
      z.object({
        name: z.string(),
        luaType: z.enum(['string', 'number', 'boolean', 'table', 'any']),
      })
    )
    .default([])
    .describe('Event parameters'),
});

export const GenerateCommandSchema = z.object({
  commandName: z.string().describe('Command without slash, e.g. "tp"'),
  side: z.enum(['client', 'server']).describe('Script side that registers the command'),
  requireAce: z.boolean().default(false).describe('Require ACE permission to use'),
  acePrincipal: z.string().optional().default('command').describe('ACE principal group'),
  parameters: z
    .array(
      z.object({
        name: z.string(),
        description: z.string().optional(),
      })
    )
    .default([])
    .describe('Command parameters'),
  description: z.string().optional().describe('Command description for documentation'),
});

export const GenerateCallbackSchema = z.object({
  callbackName: z.string().describe('Callback identifier, e.g. "myresource:getPlayerData"'),
  framework: z.enum(['esx', 'qbcore']).describe('Framework to generate callback for'),
  serverLogic: z
    .string()
    .optional()
    .describe('Lua code to place in the server callback body'),
});

export type GenerateLuaScriptInput = z.infer<typeof GenerateLuaScriptSchema>;
export type GenerateEventHandlerInput = z.infer<typeof GenerateEventHandlerSchema>;
export type GenerateCommandInput = z.infer<typeof GenerateCommandSchema>;
export type GenerateCallbackInput = z.infer<typeof GenerateCallbackSchema>;
