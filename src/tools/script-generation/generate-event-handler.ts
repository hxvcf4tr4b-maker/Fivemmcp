import type { GenerateEventHandlerInput } from '../../schemas/script.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGenerateEventHandler(
  args: GenerateEventHandlerInput
): Promise<McpContent> {
  const params = args.parameters.map((p) => p.name).join(', ');
  const paramComments = args.parameters
    .map((p) => `  -- @param ${p.name}: ${p.luaType}`)
    .join('\n');

  const lines: string[] = [
    `-- Event handler: ${args.eventName}`,
    `-- Side: ${args.side}`,
    `-- Networked: ${args.isNetworked}`,
  ];

  if (args.isNetworked && args.side === 'server') {
    lines.push(`RegisterNetEvent('${args.eventName}', true)`);
  }

  lines.push(`AddEventHandler('${args.eventName}', function(${params})`);

  if (paramComments) {
    lines.push(paramComments);
  }

  if (args.side === 'server' && args.isNetworked) {
    lines.push(`  local src = source`);
  }

  lines.push(`  -- TODO: implement handler logic`);
  lines.push(`end)`);
  lines.push(``);

  // Also generate trigger code
  lines.push(`-- To trigger this event:`);
  if (args.isNetworked) {
    if (args.side === 'server') {
      lines.push(`-- From client: TriggerServerEvent('${args.eventName}'${params ? `, ${params}` : ''})`);
    } else {
      lines.push(`-- From server: TriggerClientEvent('${args.eventName}', source${params ? `, ${params}` : ''})`);
      lines.push(`-- From server (all): TriggerClientEvent('${args.eventName}', -1${params ? `, ${params}` : ''})`);
    }
  } else {
    lines.push(`-- Local: TriggerEvent('${args.eventName}'${params ? `, ${params}` : ''})`);
  }

  return {
    content: [
      {
        type: 'text',
        text: ['```lua', lines.join('\n'), '```'].join('\n'),
      },
    ],
  };
}
