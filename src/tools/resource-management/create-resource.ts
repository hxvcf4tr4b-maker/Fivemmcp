import path from 'path';
import {
  safePath,
  directoryExists,
  writeFileSafe,
} from '../../utils/file-system.js';
import {
  ResourceAlreadyExistsError,
  FileSystemError,
  FivemMcpError,
} from '../../utils/errors.js';
import { generateManifest } from '../../templates/manifest/fxmanifest.lua.js';
import { generateClientScript } from '../../templates/lua/client-base.lua.js';
import { generateServerScript } from '../../templates/lua/server-base.lua.js';
import { generateEsxClientScript } from '../../templates/lua/esx-client.lua.js';
import { generateEsxServerScript } from '../../templates/lua/esx-server.lua.js';
import { generateQbCoreClientScript } from '../../templates/lua/qbcore-client.lua.js';
import { generateQbCoreServerScript } from '../../templates/lua/qbcore-server.lua.js';
import type { CreateResourceInput } from '../../schemas/resource.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleCreateResource(args: CreateResourceInput): Promise<McpContent> {
  try {
    const resourceDir = safePath(args.basePath, args.name);

    if (await directoryExists(resourceDir)) {
      throw new ResourceAlreadyExistsError(resourceDir);
    }

    const clientScripts: string[] = [];
    const serverScripts: string[] = [];
    const sharedScripts: string[] = [];
    const dependencies: string[] = [];
    const createdFiles: string[] = [];

    if (args.framework === 'esx') {
      dependencies.push('es_extended');
    } else if (args.framework === 'qbcore') {
      dependencies.push('qb-core');
    }

    if (args.includeShared) {
      sharedScripts.push('shared.lua');
    }
    if (args.includeClient) {
      clientScripts.push('client.lua');
    }
    if (args.includeServer) {
      serverScripts.push('server.lua');
      if (args.framework !== 'none') {
        serverScripts.push('@oxmysql/lib/MySQL.lua');
      }
    }

    const manifest = generateManifest({
      author: args.author,
      description: args.description,
      version: args.version,
      clientScripts,
      serverScripts: serverScripts.filter((s) => !s.startsWith('@')),
      sharedScripts,
      dependencies,
      exports: [],
      serverExports: [],
    });

    // Build server_scripts with @oxmysql inline in manifest if needed
    const manifestFull = args.framework !== 'none' && args.includeServer
      ? manifest.replace(
          `server_scripts {`,
          `server_scripts {\n  '@oxmysql/lib/MySQL.lua',`
        )
      : manifest;

    await writeFileSafe(path.join(resourceDir, 'fxmanifest.lua'), manifestFull);
    createdFiles.push('fxmanifest.lua');

    if (args.includeShared) {
      const sharedContent = `-- Shared Script: ${args.name}\n-- Accessible from both client and server\n\nSharedConfig = {\n  resourceName = '${args.name}',\n}\n`;
      await writeFileSafe(path.join(resourceDir, 'shared.lua'), sharedContent);
      createdFiles.push('shared.lua');
    }

    if (args.includeClient) {
      let clientContent: string;
      if (args.framework === 'esx') {
        clientContent = generateEsxClientScript({ resourceName: args.name, features: [] });
      } else if (args.framework === 'qbcore') {
        clientContent = generateQbCoreClientScript({ resourceName: args.name, features: [] });
      } else {
        clientContent = generateClientScript({ resourceName: args.name, features: [] });
      }
      await writeFileSafe(path.join(resourceDir, 'client.lua'), clientContent);
      createdFiles.push('client.lua');
    }

    if (args.includeServer) {
      let serverContent: string;
      if (args.framework === 'esx') {
        serverContent = generateEsxServerScript({ resourceName: args.name, features: [] });
      } else if (args.framework === 'qbcore') {
        serverContent = generateQbCoreServerScript({ resourceName: args.name, features: [] });
      } else {
        serverContent = generateServerScript({ resourceName: args.name, features: [] });
      }
      await writeFileSafe(path.join(resourceDir, 'server.lua'), serverContent);
      createdFiles.push('server.lua');
    }

    return {
      content: [
        {
          type: 'text',
          text: [
            `Successfully created resource '${args.name}' at: ${resourceDir}`,
            ``,
            `Framework: ${args.framework}`,
            ``,
            `Files created:`,
            ...createdFiles.map((f) => `  - ${f}`),
            ``,
            `To use this resource, add the following to your server.cfg:`,
            `  ensure ${args.name}`,
          ].join('\n'),
        },
      ],
    };
  } catch (err) {
    if (err instanceof FivemMcpError) return err.toMcpContent();
    throw err;
  }
}
