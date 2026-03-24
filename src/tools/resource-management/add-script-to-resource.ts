import path from 'path';
import { promises as fs } from 'fs';
import { safePath, directoryExists, writeFileSafe, fileExists } from '../../utils/file-system.js';
import { parseManifest, serializeManifest } from '../../utils/manifest-parser.js';
import { FivemMcpError, ResourceNotFoundError, FileSystemError } from '../../utils/errors.js';
import { generateClientScript } from '../../templates/lua/client-base.lua.js';
import { generateServerScript } from '../../templates/lua/server-base.lua.js';
import type { AddScriptInput } from '../../schemas/resource.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleAddScriptToResource(args: AddScriptInput): Promise<McpContent> {
  try {
    if (!(await directoryExists(args.resourcePath))) {
      throw new ResourceNotFoundError(args.resourcePath);
    }

    const scriptPath = safePath(args.resourcePath, args.fileName);

    if (await fileExists(scriptPath)) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: File already exists: ${scriptPath}\nRemove it first or choose a different name.`,
          },
        ],
      };
    }

    // Generate default content if not provided
    let content = args.content;
    if (!content) {
      const resourceName = path.basename(args.resourcePath);
      if (args.scriptType === 'client') {
        content = generateClientScript({ resourceName, features: [] });
      } else if (args.scriptType === 'server') {
        content = generateServerScript({ resourceName, features: [] });
      } else {
        content = `-- Shared Script\n-- Accessible from both client and server\n`;
      }
    }

    await writeFileSafe(scriptPath, content);

    // Update fxmanifest.lua
    const manifestPath = path.join(args.resourcePath, 'fxmanifest.lua');
    if (await fileExists(manifestPath)) {
      const manifestContent = await fs.readFile(manifestPath, 'utf-8');
      const parsed = parseManifest(manifestContent);

      const scriptKey = `${args.scriptType}_scripts` as keyof typeof parsed;
      const scripts = parsed[scriptKey] as string[];
      if (!scripts.includes(args.fileName)) {
        scripts.push(args.fileName);
        const updated = serializeManifest(parsed);
        await writeFileSafe(manifestPath, updated);
      }
    }

    return {
      content: [
        {
          type: 'text',
          text: [
            `Successfully added ${args.scriptType} script: ${args.fileName}`,
            `Path: ${scriptPath}`,
            ``,
            `The fxmanifest.lua has been updated to include this script.`,
          ].join('\n'),
        },
      ],
    };
  } catch (err) {
    if (err instanceof FivemMcpError) return err.toMcpContent();
    if (err instanceof Error) {
      return new FileSystemError(err.message).toMcpContent();
    }
    throw err;
  }
}
