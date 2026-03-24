import { generateQbCoreClientScript } from '../../templates/lua/qbcore-client.lua.js';
import { generateQbCoreServerScript } from '../../templates/lua/qbcore-server.lua.js';
import type { GenerateQbCoreScriptInput } from '../../schemas/framework.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGenerateQbCoreScript(
  args: GenerateQbCoreScriptInput
): Promise<McpContent> {
  const opts = {
    resourceName: args.resourceName,
    features: [],
    feature: args.feature,
  };

  const code =
    args.scriptType === 'client'
      ? generateQbCoreClientScript(opts)
      : generateQbCoreServerScript(opts);

  return {
    content: [
      {
        type: 'text',
        text: [
          `Generated QBCore ${args.scriptType} script for feature '${args.feature}' in resource '${args.resourceName}':`,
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
