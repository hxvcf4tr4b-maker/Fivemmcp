import { generateServerConfig } from '../../templates/config/server-cfg.js';
import type { CreateServerConfigInput } from '../../schemas/server-config.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleCreateServerConfig(args: CreateServerConfigInput): Promise<McpContent> {
  const config = generateServerConfig({
    serverName: args.serverName,
    maxPlayers: args.maxPlayers,
    licenseKey: args.licenseKey,
    onesyncMode: args.onesyncMode,
    framework: args.framework,
    steamApiKey: args.steamApiKey,
    mysqlConnectionString: args.mysqlConnectionString,
    additionalResources: args.additionalResources,
  });

  return {
    content: [
      {
        type: 'text',
        text: [
          `Generated server.cfg for '${args.serverName}':`,
          ``,
          '```cfg',
          config,
          '```',
          ``,
          `Save this as server.cfg in your FiveM server root directory.`,
          args.licenseKey
            ? ''
            : `\nRemember to replace YOUR_LICENSE_KEY_HERE with your actual license key from https://keymaster.fivem.net`,
        ]
          .filter((l) => l !== null)
          .join('\n'),
      },
    ],
  };
}
