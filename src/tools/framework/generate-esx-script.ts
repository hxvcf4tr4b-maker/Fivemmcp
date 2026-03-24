import { generateEsxClientScript } from '../../templates/lua/esx-client.lua.js';
import { generateEsxServerScript } from '../../templates/lua/esx-server.lua.js';
import type { GenerateEsxScriptInput } from '../../schemas/framework.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGenerateEsxScript(args: GenerateEsxScriptInput): Promise<McpContent> {
  const opts = {
    resourceName: args.resourceName,
    features: [],
    feature: args.feature,
  };

  const code =
    args.scriptType === 'client'
      ? generateEsxClientScript(opts)
      : generateEsxServerScript(opts);

  return {
    content: [
      {
        type: 'text',
        text: [
          `Generated ESX ${args.scriptType} script for feature '${args.feature}' in resource '${args.resourceName}':`,
          ``,
          '```lua',
          code,
          '```',
          ``,
          args.scriptType === 'client'
            ? `Place this code in your client.lua file.`
            : `Place this code in your server.lua file.`,
        ].join('\n'),
      },
    ],
  };
}
