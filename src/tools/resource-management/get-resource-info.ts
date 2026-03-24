import path from 'path';
import { promises as fs } from 'fs';
import { directoryExists, listFilesRecursive } from '../../utils/file-system.js';
import { parseManifest } from '../../utils/manifest-parser.js';
import { FivemMcpError, ResourceNotFoundError, FileSystemError } from '../../utils/errors.js';
import type { GetResourceInfoInput } from '../../schemas/resource.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGetResourceInfo(args: GetResourceInfoInput): Promise<McpContent> {
  try {
    if (!(await directoryExists(args.resourcePath))) {
      throw new ResourceNotFoundError(args.resourcePath);
    }

    const manifestPath = path.join(args.resourcePath, 'fxmanifest.lua');
    let manifestContent: string;
    try {
      manifestContent = await fs.readFile(manifestPath, 'utf-8');
    } catch {
      return {
        content: [
          {
            type: 'text',
            text: `No fxmanifest.lua found in: ${args.resourcePath}`,
          },
        ],
      };
    }

    const parsed = parseManifest(manifestContent);
    const allFiles = await listFilesRecursive(args.resourcePath);
    const relativeFiles = allFiles.map((f) => path.relative(args.resourcePath, f));

    const lines: string[] = [
      `Resource: ${path.basename(args.resourcePath)}`,
      `Path: ${args.resourcePath}`,
      ``,
      `=== Manifest ===`,
      `FX Version: ${parsed.fx_version ?? 'not set'}`,
      `Game: ${parsed.game ?? 'not set'}`,
      `Author: ${parsed.author ?? 'not set'}`,
      `Description: ${parsed.description ?? 'not set'}`,
      `Version: ${parsed.version ?? 'not set'}`,
    ];

    if (parsed.dependencies.length > 0) {
      lines.push(`Dependencies: ${parsed.dependencies.join(', ')}`);
    }

    if (parsed.shared_scripts.length > 0) {
      lines.push(``, `Shared Scripts:`);
      parsed.shared_scripts.forEach((s) => lines.push(`  - ${s}`));
    }

    if (parsed.client_scripts.length > 0) {
      lines.push(``, `Client Scripts:`);
      parsed.client_scripts.forEach((s) => lines.push(`  - ${s}`));
    }

    if (parsed.server_scripts.length > 0) {
      lines.push(``, `Server Scripts:`);
      parsed.server_scripts.forEach((s) => lines.push(`  - ${s}`));
    }

    if (parsed.exports.length > 0) {
      lines.push(``, `Exports: ${parsed.exports.join(', ')}`);
    }

    if (parsed.server_exports.length > 0) {
      lines.push(`Server Exports: ${parsed.server_exports.join(', ')}`);
    }

    if (parsed.ui_page) {
      lines.push(`UI Page: ${parsed.ui_page}`);
    }

    lines.push(``, `=== Files (${relativeFiles.length}) ===`);
    relativeFiles.forEach((f) => lines.push(`  ${f}`));

    return {
      content: [
        {
          type: 'text',
          text: lines.join('\n'),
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
