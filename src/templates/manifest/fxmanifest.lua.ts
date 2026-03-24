export interface ManifestOptions {
  name?: string;
  author?: string;
  description?: string;
  version: string;
  fxVersion?: 'cerulean' | 'bodacious' | 'adamant';
  game?: 'gta5' | 'rdr3' | 'common';
  clientScripts: string[];
  serverScripts: string[];
  sharedScripts: string[];
  dependencies: string[];
  exports: string[];
  serverExports: string[];
  uiPage?: string;
  files?: string[];
  lua54?: boolean;
}

export function generateManifest(opts: ManifestOptions): string {
  const fxVersion = opts.fxVersion ?? 'cerulean';
  const game = opts.game ?? 'gta5';
  const lines: string[] = [
    `fx_version '${fxVersion}'`,
    `game '${game}'`,
    ``,
    `author '${opts.author ?? 'Unknown'}'`,
    `description '${opts.description ?? ''}'`,
    `version '${opts.version}'`,
  ];

  if (opts.lua54) {
    lines.push(`lua54 'yes'`);
  }

  lines.push(``);

  if (opts.dependencies.length > 0) {
    lines.push(`dependencies {`);
    for (const dep of opts.dependencies) {
      lines.push(`  '${dep}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.sharedScripts.length > 0) {
    lines.push(`shared_scripts {`);
    for (const s of opts.sharedScripts) {
      lines.push(`  '${s}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.clientScripts.length > 0) {
    lines.push(`client_scripts {`);
    for (const s of opts.clientScripts) {
      lines.push(`  '${s}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.serverScripts.length > 0) {
    lines.push(`server_scripts {`);
    for (const s of opts.serverScripts) {
      lines.push(`  '${s}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.exports.length > 0) {
    lines.push(`exports {`);
    for (const e of opts.exports) {
      lines.push(`  '${e}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.serverExports.length > 0) {
    lines.push(`server_exports {`);
    for (const e of opts.serverExports) {
      lines.push(`  '${e}',`);
    }
    lines.push(`}`);
    lines.push(``);
  }

  if (opts.uiPage) {
    lines.push(`ui_page '${opts.uiPage}'`);
    lines.push(``);
  }

  if (opts.files && opts.files.length > 0) {
    lines.push(`files {`);
    for (const f of opts.files) {
      lines.push(`  '${f}',`);
    }
    lines.push(`}`);
  }

  return lines.join('\n');
}
