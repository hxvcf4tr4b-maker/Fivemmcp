import type { GenerateCommandInput } from '../../schemas/script.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGenerateCommand(args: GenerateCommandInput): Promise<McpContent> {
  const lines: string[] = [
    `-- Command: /${args.commandName}`,
  ];

  if (args.description) {
    lines.push(`-- Description: ${args.description}`);
  }

  if (args.requireAce) {
    lines.push(`-- Requires ACE permission: ${args.acePrincipal}.${args.commandName}`);
    lines.push(`-- Add to server.cfg: add_ace group.admin ${args.acePrincipal}.${args.commandName} allow`);
  }

  lines.push(``);

  if (args.side === 'server') {
    lines.push(`RegisterCommand('${args.commandName}', function(source, args, rawCommand)`);
    lines.push(`  local src = source`);
    lines.push(`  -- source == 0 means server console`);
    lines.push(``);

    args.parameters.forEach((param, i) => {
      const comment = param.description ? ` -- ${param.description}` : '';
      lines.push(`  local ${param.name} = args[${i + 1}]${comment}`);
    });

    if (args.parameters.length > 0) {
      lines.push(``);
      lines.push(`  if not ${args.parameters[0].name} then`);
      lines.push(`    print('Usage: /${args.commandName} ${args.parameters.map((p) => `[${p.name}]`).join(' ')}')`);
      lines.push(`    return`);
      lines.push(`  end`);
    }

    lines.push(``);
    lines.push(`  -- TODO: implement command logic`);
  } else {
    lines.push(`RegisterCommand('${args.commandName}', function(source, args, rawCommand)`);
    lines.push(`  -- source is always 0 on client side`);
    lines.push(``);

    args.parameters.forEach((param, i) => {
      const comment = param.description ? ` -- ${param.description}` : '';
      lines.push(`  local ${param.name} = args[${i + 1}]${comment}`);
    });

    if (args.parameters.length > 0) {
      lines.push(``);
      lines.push(`  if not ${args.parameters[0].name} then`);
      lines.push(`    print('Usage: /${args.commandName} ${args.parameters.map((p) => `[${p.name}]`).join(' ')}')`);
      lines.push(`    return`);
      lines.push(`  end`);
    }

    lines.push(``);
    lines.push(`  -- TODO: implement command logic`);
  }

  lines.push(`end, ${args.requireAce ? 'true' : 'false'}) -- ${args.requireAce ? 'restricted (ACE required)' : 'unrestricted'}`);

  return {
    content: [
      {
        type: 'text',
        text: ['```lua', lines.join('\n'), '```'].join('\n'),
      },
    ],
  };
}
