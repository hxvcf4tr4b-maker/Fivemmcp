import { promises as fs } from 'fs';
import path from 'path';
import { PathTraversalError, FileSystemError } from './errors.js';

/**
 * Prevents path traversal: ensures the resolved path stays under basePath.
 */
export function safePath(basePath: string, ...segments: string[]): string {
  const resolved = path.resolve(basePath, ...segments);
  const base = path.resolve(basePath);
  if (!resolved.startsWith(base + path.sep) && resolved !== base) {
    throw new PathTraversalError(resolved);
  }
  return resolved;
}

export async function ensureDir(dirPath: string): Promise<void> {
  try {
    await fs.mkdir(dirPath, { recursive: true });
  } catch (err) {
    throw new FileSystemError(`Failed to create directory ${dirPath}: ${(err as Error).message}`);
  }
}

export async function writeFileSafe(filePath: string, content: string): Promise<void> {
  try {
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, content, 'utf-8');
  } catch (err) {
    if (err instanceof FileSystemError) throw err;
    throw new FileSystemError(`Failed to write file ${filePath}: ${(err as Error).message}`);
  }
}

export async function readFileSafe(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (err) {
    throw new FileSystemError(`Failed to read file ${filePath}: ${(err as Error).message}`);
  }
}

export async function directoryExists(dirPath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(dirPath);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

export async function listSubdirectories(dirPath: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    return entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
  } catch (err) {
    throw new FileSystemError(
      `Failed to list directories in ${dirPath}: ${(err as Error).message}`
    );
  }
}

export async function listFilesRecursive(dirPath: string): Promise<string[]> {
  const results: string[] = [];
  async function walk(current: string): Promise<void> {
    const entries = await fs.readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else {
        results.push(full);
      }
    }
  }
  await walk(dirPath);
  return results;
}
