import path from 'path';
import { promises as fs } from 'fs';
import { directoryExists, listSubdirectories } from '../../utils/file-system.js';
import { parseManifest } from '../../utils/manifest-parser.js';
import { FivemMcpError, FileSystemError } from '../../utils/errors.js';
import type { ListResourcesInput } from '../../schemas/resource.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleListResources(args: ListResourcesInput): Promise<McpContent> {
  try {
    let searchPath = args.serverPath;

    // If not ending in resources/, try appending it
    if (!searchPath.endsWith('resources') && !searchPath.endsWith('resources/')) {
      const withResources = path.join(searchPath, 'resources');
      if (await directoryExists(withResources)) {
        searchPath = withResources;
      }
    }

    if (!(await directoryExists(searchPath))) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: Directory not found: ${searchPath}`,
          },
        ],
      };
    }

    const subdirs = await listSubdirectories(searchPath);
    const resources: Array<{ name: string; fxVersion?: string; game?: string; description?: string }> = [];

    for (const dir of subdirs) {
      const manifestPath = path.join(searchPath, dir, 'fxmanifest.lua');
      try {
        const content = await fs.readFile(manifestPath, 'utf-8');
        const parsed = parseManifest(content);
        resources.push({
          name: dir,
          fxVersion: parsed.fx_version,
          game: parsed.game,
          description: parsed.description,
        });
      } catch {
        // No fxmanifest.lua - skip (also check legacy resource_manifest_version)
        const legacyPath = path.join(searchPath, dir, '__resource.lua');
        try {
          await fs.access(legacyPath);
          resources.push({ name: dir, fxVersion: 'legacy (__resource.lua)' });
        } catch {
          // Not a valid resource
        }
      }
    }

    if (resources.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No valid FiveM resources found in: ${searchPath}`,
          },
        ],
      };
    }

    const header = `Found ${resources.length} resource(s) in: ${searchPath}\n`;
    const rows = resources.map((r) => {
      const desc = r.description ? ` - ${r.description}` : '';
      const version = r.fxVersion ? ` [${r.fxVersion}]` : '';
      const game = r.game ? ` (${r.game})` : '';
      return `  ${r.name}${version}${game}${desc}`;
    });

    return {
      content: [
        {
          type: 'text',
          text: header + rows.join('\n'),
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
