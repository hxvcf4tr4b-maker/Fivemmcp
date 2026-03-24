import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

// Schemas
import {
  CreateResourceSchema,
  ListResourcesSchema,
  GetResourceInfoSchema,
  AddScriptSchema,
} from './schemas/resource.js';
import {
  GenerateLuaScriptSchema,
  GenerateEventHandlerSchema,
  GenerateCommandSchema,
  GenerateCallbackSchema,
} from './schemas/script.js';
import {
  CreateServerConfigSchema,
  AddConvarsSchema,
  GenerateDatabaseSchemaSchema,
} from './schemas/server-config.js';
import {
  GenerateEsxScriptSchema,
  GenerateQbCoreScriptSchema,
  CreateNuiFrameSchema,
  ValidateManifestSchema,
  GetNativeInfoSchema,
} from './schemas/framework.js';

// Handlers
import { handleCreateResource } from './tools/resource-management/create-resource.js';
import { handleListResources } from './tools/resource-management/list-resources.js';
import { handleGetResourceInfo } from './tools/resource-management/get-resource-info.js';
import { handleAddScriptToResource } from './tools/resource-management/add-script-to-resource.js';
import { handleGenerateLuaScript } from './tools/script-generation/generate-lua-script.js';
import { handleGenerateEventHandler } from './tools/script-generation/generate-event-handler.js';
import { handleGenerateCommand } from './tools/script-generation/generate-command.js';
import { handleGenerateCallback } from './tools/script-generation/generate-callback.js';
import { handleCreateServerConfig } from './tools/server-config/create-server-config.js';
import { handleAddConvars } from './tools/server-config/add-convars.js';
import { handleGenerateDatabaseSchema } from './tools/server-config/generate-database-schema.js';
import { handleGenerateEsxScript } from './tools/framework/generate-esx-script.js';
import { handleGenerateQbCoreScript } from './tools/framework/generate-qbcore-script.js';
import { handleCreateNuiFrame } from './tools/nui/create-nui-frame.js';
import { handleGetNativeInfo } from './tools/utilities/get-native-info.js';
import { handleValidateManifest } from './tools/utilities/validate-manifest.js';

export async function startServer(): Promise<void> {
  const server = new McpServer({
    name: 'fivem-mcp-server',
    version: '1.0.0',
  });

  // ── Resource Management ────────────────────────────────────────────────────

  server.registerTool(
    'create_resource',
    {
      title: 'Create FiveM Resource',
      description:
        'Scaffold a new FiveM resource directory with fxmanifest.lua and optional starter scripts. Supports ESX, QBCore, or vanilla Lua.',
      inputSchema: CreateResourceSchema,
    },
    handleCreateResource
  );

  server.registerTool(
    'list_resources',
    {
      title: 'List FiveM Resources',
      description:
        'List all valid FiveM resources in a server resources/ directory. Returns resource names, fx_version, game, and description.',
      inputSchema: ListResourcesSchema,
    },
    handleListResources
  );

  server.registerTool(
    'get_resource_info',
    {
      title: 'Get Resource Info',
      description:
        'Get detailed information about a FiveM resource: parsed manifest fields, declared scripts, and all files in the resource directory.',
      inputSchema: GetResourceInfoSchema,
    },
    handleGetResourceInfo
  );

  server.registerTool(
    'add_script_to_resource',
    {
      title: 'Add Script to Resource',
      description:
        'Add a new Lua script file to an existing FiveM resource and automatically update fxmanifest.lua.',
      inputSchema: AddScriptSchema,
    },
    handleAddScriptToResource
  );

  // ── Script Generation ──────────────────────────────────────────────────────

  server.registerTool(
    'generate_lua_script',
    {
      title: 'Generate Lua Script',
      description:
        'Generate a FiveM Lua script template for client, server, or shared side. Supports ESX, QBCore, or vanilla. Optionally include features like events, commands, NUI, exports, callbacks, or database.',
      inputSchema: GenerateLuaScriptSchema,
    },
    handleGenerateLuaScript
  );

  server.registerTool(
    'generate_event_handler',
    {
      title: 'Generate Event Handler',
      description:
        'Generate AddEventHandler / RegisterNetEvent boilerplate for a FiveM event, including the corresponding TriggerEvent / TriggerServerEvent / TriggerClientEvent call.',
      inputSchema: GenerateEventHandlerSchema,
    },
    handleGenerateEventHandler
  );

  server.registerTool(
    'generate_command',
    {
      title: 'Generate Command',
      description:
        'Generate a RegisterCommand boilerplate for FiveM, with optional ACE permission restriction and parameter parsing.',
      inputSchema: GenerateCommandSchema,
    },
    handleGenerateCommand
  );

  server.registerTool(
    'generate_callback',
    {
      title: 'Generate Callback',
      description:
        'Generate ESX or QBCore callback boilerplate (server registration + client trigger).',
      inputSchema: GenerateCallbackSchema,
    },
    handleGenerateCallback
  );

  // ── Server Configuration ───────────────────────────────────────────────────

  server.registerTool(
    'create_server_config',
    {
      title: 'Create Server Config',
      description:
        'Generate a complete server.cfg file for a FiveM server, with OneSync configuration, framework resource lists, and optional MySQL/Steam settings.',
      inputSchema: CreateServerConfigSchema,
    },
    handleCreateServerConfig
  );

  server.registerTool(
    'add_convars',
    {
      title: 'Add Convars to server.cfg',
      description:
        'Append set/setr convar declarations to an existing server.cfg file.',
      inputSchema: AddConvarsSchema,
    },
    handleAddConvars
  );

  server.registerTool(
    'generate_database_schema',
    {
      title: 'Generate Database Schema',
      description:
        'Generate SQL DDL for common FiveM database tables (players, vehicles, jobs, inventory, etc.) for ESX, QBCore, or generic setups.',
      inputSchema: GenerateDatabaseSchemaSchema,
    },
    handleGenerateDatabaseSchema
  );

  // ── Framework Support ──────────────────────────────────────────────────────

  server.registerTool(
    'generate_esx_script',
    {
      title: 'Generate ESX Script',
      description:
        'Generate ESX-idiomatic Lua script for a specific feature (job_check, inventory_item, player_data, notification, progress_bar, menu, vehicle_spawn).',
      inputSchema: GenerateEsxScriptSchema,
    },
    handleGenerateEsxScript
  );

  server.registerTool(
    'generate_qbcore_script',
    {
      title: 'Generate QBCore Script',
      description:
        'Generate QBCore-idiomatic Lua script for a specific feature (job_check, inventory_item, player_data, notification, progress_bar, menu, vehicle_spawn).',
      inputSchema: GenerateQbCoreScriptSchema,
    },
    handleGenerateQbCoreScript
  );

  // ── NUI ────────────────────────────────────────────────────────────────────

  server.registerTool(
    'create_nui_frame',
    {
      title: 'Create NUI Frame',
      description:
        "Scaffold a NUI (HTML/CSS/JS) overlay inside an existing FiveM resource. Creates html/index.html, html/style.css, html/app.js, and updates fxmanifest.lua with ui_page and files entries.",
      inputSchema: CreateNuiFrameSchema,
    },
    handleCreateNuiFrame
  );

  // ── Utilities ──────────────────────────────────────────────────────────────

  server.registerTool(
    'get_native_info',
    {
      title: 'Get Native Info',
      description:
        'Look up a GTA V / FiveM native function by name (e.g. GET_PLAYER_PED) or hash (e.g. 0x43A66C31C68491C0). Returns signature, description, parameters, available sides, and usage examples.',
      inputSchema: GetNativeInfoSchema,
    },
    handleGetNativeInfo
  );

  server.registerTool(
    'validate_manifest',
    {
      title: 'Validate fxmanifest.lua',
      description:
        'Validate a FiveM fxmanifest.lua file for required fields, deprecated fields, and check that declared scripts actually exist in the resource directory.',
      inputSchema: ValidateManifestSchema,
    },
    handleValidateManifest
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
}
