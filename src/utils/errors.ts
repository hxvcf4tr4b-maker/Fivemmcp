export class FivemMcpError extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = 'FivemMcpError';
  }

  toMcpContent() {
    return {
      content: [{ type: 'text' as const, text: `Error [${this.code}]: ${this.message}` }],
    };
  }
}

export class ResourceNotFoundError extends FivemMcpError {
  constructor(resourcePath: string) {
    super(`Resource not found at path: ${resourcePath}`, 'RESOURCE_NOT_FOUND');
    this.name = 'ResourceNotFoundError';
  }
}

export class ResourceAlreadyExistsError extends FivemMcpError {
  constructor(resourcePath: string) {
    super(`Resource already exists at path: ${resourcePath}`, 'RESOURCE_ALREADY_EXISTS');
    this.name = 'ResourceAlreadyExistsError';
  }
}

export class PathTraversalError extends FivemMcpError {
  constructor(path: string) {
    super(`Path traversal detected: ${path}`, 'PATH_TRAVERSAL');
    this.name = 'PathTraversalError';
  }
}

export class InvalidManifestError extends FivemMcpError {
  constructor(message: string) {
    super(message, 'INVALID_MANIFEST');
    this.name = 'InvalidManifestError';
  }
}

export class FileSystemError extends FivemMcpError {
  constructor(message: string) {
    super(message, 'FILESYSTEM_ERROR');
    this.name = 'FileSystemError';
  }
}
