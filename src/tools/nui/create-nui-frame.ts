import path from 'path';
import { promises as fs } from 'fs';
import { safePath, directoryExists, writeFileSafe, fileExists } from '../../utils/file-system.js';
import { parseManifest, serializeManifest } from '../../utils/manifest-parser.js';
import { FivemMcpError, ResourceNotFoundError, FileSystemError } from '../../utils/errors.js';
import { generateNuiHtml } from '../../templates/nui/index.html.js';
import { generateNuiCss } from '../../templates/nui/style.css.js';
import { generateNuiJs } from '../../templates/nui/app.js.js';
import type { CreateNuiFrameInput } from '../../schemas/framework.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleCreateNuiFrame(args: CreateNuiFrameInput): Promise<McpContent> {
  try {
    if (!(await directoryExists(args.resourcePath))) {
      throw new ResourceNotFoundError(args.resourcePath);
    }

    const htmlDir = safePath(args.resourcePath, 'html');
    const createdFiles: string[] = [];

    await writeFileSafe(
      path.join(htmlDir, 'index.html'),
      generateNuiHtml({
        title: args.title,
        resourceName: args.resourceName,
        includeCloseButton: args.includeCloseButton,
      })
    );
    createdFiles.push('html/index.html');

    await writeFileSafe(path.join(htmlDir, 'style.css'), generateNuiCss());
    createdFiles.push('html/style.css');

    await writeFileSafe(
      path.join(htmlDir, 'app.js'),
      generateNuiJs({ resourceName: args.resourceName })
    );
    createdFiles.push('html/app.js');

    // Update fxmanifest.lua
    const manifestPath = path.join(args.resourcePath, 'fxmanifest.lua');
    if (await fileExists(manifestPath)) {
      const manifestContent = await fs.readFile(manifestPath, 'utf-8');
      const parsed = parseManifest(manifestContent);

      parsed.ui_page = 'html/index.html';

      if (!parsed.files.includes('html/*.html')) {
        parsed.files.push('html/*.html');
      }
      if (!parsed.files.includes('html/*.css')) {
        parsed.files.push('html/*.css');
      }
      if (!parsed.files.includes('html/*.js')) {
        parsed.files.push('html/*.js');
      }

      await writeFileSafe(manifestPath, serializeManifest(parsed));
      createdFiles.push('fxmanifest.lua (updated)');
    }

    const luaSnippet = [
      `-- Add to your client.lua:`,
      ``,
      `-- Open the UI`,
      `local function openUI(data)`,
      `  SetNuiFocus(true, true)`,
      `  SendNUIMessage(json.encode({ type = 'show', content = '' }))`,
      `end`,
      ``,
      `-- NUI close callback`,
      `RegisterNUICallback('close', function(data, cb)`,
      `  SetNuiFocus(false, false)`,
      `  cb('ok')`,
      `end)`,
    ].join('\n');

    return {
      content: [
        {
          type: 'text',
          text: [
            `NUI frame created for resource '${args.resourceName}':`,
            ``,
            `Files created/updated:`,
            ...createdFiles.map((f) => `  - ${f}`),
            ``,
            `Lua integration snippet:`,
            '```lua',
            luaSnippet,
            '```',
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
