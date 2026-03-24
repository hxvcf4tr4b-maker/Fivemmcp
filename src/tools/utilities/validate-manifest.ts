import path from 'path';
import { promises as fs } from 'fs';
import { directoryExists, fileExists } from '../../utils/file-system.js';
import { parseManifest } from '../../utils/manifest-parser.js';
import { FivemMcpError, FileSystemError, InvalidManifestError } from '../../utils/errors.js';
import type { ValidateManifestInput } from '../../schemas/framework.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleValidateManifest(args: ValidateManifestInput): Promise<McpContent> {
  try {
    let content: string;
    let resourcePath: string | undefined = args.resourcePath;

    if (args.resourcePath) {
      if (!(await directoryExists(args.resourcePath))) {
        throw new InvalidManifestError(`Resource directory not found: ${args.resourcePath}`);
      }
      const manifestPath = path.join(args.resourcePath, 'fxmanifest.lua');
      try {
        content = await fs.readFile(manifestPath, 'utf-8');
      } catch {
        throw new InvalidManifestError(`fxmanifest.lua not found in: ${args.resourcePath}`);
      }
    } else if (args.manifestContent) {
      content = args.manifestContent;
      resourcePath = undefined;
    } else {
      return {
        content: [
          {
            type: 'text',
            text: 'Error: Provide either resourcePath or manifestContent.',
          },
        ],
      };
    }

    const parsed = parseManifest(content);
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required fields
    if (!parsed.fx_version) {
      errors.push('Missing required field: fx_version');
    } else {
      const validVersions = ['cerulean', 'bodacious', 'adamant'];
      if (!validVersions.includes(parsed.fx_version)) {
        warnings.push(`fx_version '${parsed.fx_version}' is not a known value (expected: ${validVersions.join(', ')})`);
      }
    }

    if (!parsed.game) {
      errors.push('Missing required field: game');
    } else {
      const validGames = ['gta5', 'rdr3', 'common'];
      if (!validGames.includes(parsed.game)) {
        warnings.push(`game '${parsed.game}' is not a known value (expected: ${validGames.join(', ')})`);
      }
    }

    // Deprecated fields
    if (content.includes('resource_manifest_version')) {
      warnings.push('resource_manifest_version is deprecated - use fx_version instead');
    }
    if (content.includes('__resource.lua')) {
      warnings.push('__resource.lua is deprecated - use fxmanifest.lua instead');
    }

    // Check declared files exist (only if resourcePath is provided)
    if (resourcePath) {
      const allDeclaredScripts = [
        ...parsed.client_scripts,
        ...parsed.server_scripts,
        ...parsed.shared_scripts,
      ];

      for (const script of allDeclaredScripts) {
        // Skip @-prefixed (external) scripts
        if (script.startsWith('@')) continue;
        // Skip glob patterns
        if (script.includes('*')) continue;

        const scriptPath = path.join(resourcePath, script);
        if (!(await fileExists(scriptPath))) {
          errors.push(`Declared script not found: ${script}`);
        }
      }
    }

    // Check for at least one script
    const totalScripts =
      parsed.client_scripts.length +
      parsed.server_scripts.length +
      parsed.shared_scripts.length;

    if (totalScripts === 0) {
      warnings.push('No scripts declared (client_scripts, server_scripts, or shared_scripts)');
    }

    const status = errors.length === 0 ? 'VALID' : 'INVALID';
    const lines: string[] = [
      `Manifest Validation: ${status}`,
      ``,
      `Fields:`,
      `  fx_version: ${parsed.fx_version ?? '(not set)'}`,
      `  game:       ${parsed.game ?? '(not set)'}`,
      `  author:     ${parsed.author ?? '(not set)'}`,
      `  version:    ${parsed.version ?? '(not set)'}`,
      ``,
      `Scripts:`,
      `  shared:  ${parsed.shared_scripts.length} file(s)`,
      `  client:  ${parsed.client_scripts.length} file(s)`,
      `  server:  ${parsed.server_scripts.length} file(s)`,
    ];

    if (errors.length > 0) {
      lines.push(``, `Errors (${errors.length}):`);
      errors.forEach((e) => lines.push(`  ✗ ${e}`));
    }

    if (warnings.length > 0) {
      lines.push(``, `Warnings (${warnings.length}):`);
      warnings.forEach((w) => lines.push(`  ⚠ ${w}`));
    }

    if (errors.length === 0 && warnings.length === 0) {
      lines.push(``, `✓ No issues found.`);
    }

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
