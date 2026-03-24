export interface ParsedManifest {
  fx_version?: string;
  game?: string;
  author?: string;
  description?: string;
  version?: string;
  lua54?: string;
  client_scripts: string[];
  server_scripts: string[];
  shared_scripts: string[];
  dependencies: string[];
  exports: string[];
  server_exports: string[];
  ui_page?: string;
  files: string[];
  [key: string]: string | string[] | undefined;
}

/**
 * Regex-based parser for fxmanifest.lua DSL.
 * Handles single-value fields and multi-line array blocks.
 */
export function parseManifest(content: string): ParsedManifest {
  const result: ParsedManifest = {
    client_scripts: [],
    server_scripts: [],
    shared_scripts: [],
    dependencies: [],
    exports: [],
    server_exports: [],
    files: [],
  };

  const singleValueFields = [
    'fx_version', 'game', 'author', 'description', 'version', 'lua54', 'ui_page',
    'resource_manifest_version',
  ];

  const arrayFields = [
    'client_scripts', 'server_scripts', 'shared_scripts', 'dependencies',
    'exports', 'server_exports', 'files',
  ];

  // Parse single-value fields: key 'value' or key "value"
  for (const field of singleValueFields) {
    const re = new RegExp(`^\\s*${field}\\s+['"]([^'"]+)['"]`, 'm');
    const match = content.match(re);
    if (match) {
      result[field] = match[1];
    }
  }

  // Parse array fields: key { 'a', 'b', ... } possibly multi-line
  for (const field of arrayFields) {
    const re = new RegExp(`${field}\\s*\\{([^}]*)\\}`, 's');
    const match = content.match(re);
    if (match) {
      const inner = match[1];
      const items = [...inner.matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
      result[field] = items;
    } else {
      // Single-item shorthand: client_script 'file.lua'
      const shortRe = new RegExp(`^\\s*${field.replace('_scripts', '_script').replace('_exports', '_export')}\\s+['"]([^'"]+)['"]`, 'm');
      const shortMatch = content.match(shortRe);
      if (shortMatch) {
        (result[field] as string[]).push(shortMatch[1]);
      }
    }
  }

  return result;
}

/**
 * Generate fxmanifest.lua content from a parsed manifest object.
 */
export function serializeManifest(manifest: ParsedManifest): string {
  const lines: string[] = [];

  const addField = (key: string, value: string | undefined) => {
    if (value !== undefined) {
      lines.push(`${key} '${value}'`);
    }
  };

  const addArray = (key: string, values: string[]) => {
    if (values.length === 0) return;
    if (values.length === 1) {
      lines.push(`${key} { '${values[0]}' }`);
    } else {
      lines.push(`${key} {`);
      for (const v of values) {
        lines.push(`  '${v}',`);
      }
      lines.push('}');
    }
    lines.push('');
  };

  addField('fx_version', manifest.fx_version);
  addField('game', manifest.game);
  lines.push('');
  addField('author', manifest.author);
  addField('description', manifest.description);
  addField('version', manifest.version);
  if (manifest.lua54) addField('lua54', manifest.lua54);
  lines.push('');

  addArray('dependencies', manifest.dependencies);
  addArray('shared_scripts', manifest.shared_scripts);
  addArray('client_scripts', manifest.client_scripts);
  addArray('server_scripts', manifest.server_scripts);
  addArray('exports', manifest.exports);
  addArray('server_exports', manifest.server_exports);

  if (manifest.ui_page) {
    addField('ui_page', manifest.ui_page);
    lines.push('');
  }

  addArray('files', manifest.files);

  return lines.join('\n');
}
