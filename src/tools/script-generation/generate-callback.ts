import type { GenerateCallbackInput } from '../../schemas/script.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGenerateCallback(args: GenerateCallbackInput): Promise<McpContent> {
  const lines: string[] = [];

  if (args.framework === 'esx') {
    lines.push(`-- ESX Callback: ${args.callbackName}`);
    lines.push(``);
    lines.push(`-- SERVER: Register the callback`);
    lines.push(`ESX.RegisterServerCallback('${args.callbackName}', function(source, cb, data)`);
    lines.push(`  local src = source`);
    lines.push(`  local xPlayer = ESX.GetPlayerFromId(src)`);
    lines.push(`  if not xPlayer then return cb(nil) end`);
    lines.push(``);
    if (args.serverLogic) {
      lines.push(`  ${args.serverLogic.split('\n').join('\n  ')}`);
    } else {
      lines.push(`  -- TODO: implement callback logic`);
      lines.push(`  cb({ success = true })`);
    }
    lines.push(`end)`);
    lines.push(``);
    lines.push(`-- CLIENT: Trigger the callback`);
    lines.push(`ESX.TriggerServerCallback('${args.callbackName}', function(result)`);
    lines.push(`  if result and result.success then`);
    lines.push(`    -- TODO: handle result`);
    lines.push(`  end`);
    lines.push(`end, { someData = 'value' })`);
  } else {
    // QBCore
    lines.push(`-- QBCore Callback: ${args.callbackName}`);
    lines.push(``);
    lines.push(`-- SERVER: Register the callback`);
    lines.push(`QBCore.Functions.CreateCallback('${args.callbackName}', function(source, cb, data)`);
    lines.push(`  local src = source`);
    lines.push(`  local Player = QBCore.Functions.GetPlayer(src)`);
    lines.push(`  if not Player then return cb(nil) end`);
    lines.push(``);
    if (args.serverLogic) {
      lines.push(`  ${args.serverLogic.split('\n').join('\n  ')}`);
    } else {
      lines.push(`  -- TODO: implement callback logic`);
      lines.push(`  cb({ success = true })`);
    }
    lines.push(`end)`);
    lines.push(``);
    lines.push(`-- CLIENT: Trigger the callback`);
    lines.push(`QBCore.Functions.TriggerCallback('${args.callbackName}', function(result)`);
    lines.push(`  if result and result.success then`);
    lines.push(`    -- TODO: handle result`);
    lines.push(`  end`);
    lines.push(`end, { someData = 'value' })`);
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
