import { promises as fs } from 'fs';
import { fileExists } from '../../utils/file-system.js';
import { FivemMcpError, FileSystemError } from '../../utils/errors.js';
import type { AddConvarsInput } from '../../schemas/server-config.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleAddConvars(args: AddConvarsInput): Promise<McpContent> {
  try {
    if (!(await fileExists(args.configPath))) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: server.cfg not found at: ${args.configPath}`,
          },
        ],
      };
    }

    const existing = await fs.readFile(args.configPath, 'utf-8');
    const newLines: string[] = [
      ``,
      `# Added by fivem-mcp-server`,
    ];

    for (const convar of args.convars) {
      const cmd = convar.isConvarReplicate ? 'setr' : 'set';
      newLines.push(`${cmd} ${convar.key} "${convar.value}"`);
    }

    const updated = existing.trimEnd() + '\n' + newLines.join('\n') + '\n';
    await fs.writeFile(args.configPath, updated, 'utf-8');

    return {
      content: [
        {
          type: 'text',
          text: [
            `Successfully added ${args.convars.length} convar(s) to: ${args.configPath}`,
            ``,
            `Added:`,
            ...args.convars.map((c) => `  ${c.isConvarReplicate ? 'setr' : 'set'} ${c.key} = "${c.value}"`),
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
