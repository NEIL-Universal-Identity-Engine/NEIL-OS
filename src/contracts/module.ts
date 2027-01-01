export type ModuleLifecycleState =
  | "registered"
  | "validated"
  | "ready"
  | "starting"
  | "running"
  | "degraded"
  | "stopping"
  | "stopped"
  | "failed"
  | "retired";

export interface ModuleDependency {
  readonly moduleId: string;
  readonly versionRange: string;
  readonly optional: boolean;
}

export interface SystemModuleManifest {
  readonly id: string;
  readonly version: string;
  readonly contractVersion: string;
  readonly entrypoint: string;
  readonly dependencies: readonly ModuleDependency[];
  readonly capabilities: readonly string[];
  readonly requestedPermissions: readonly string[];
  readonly supportedRuntimes: readonly string[];
  readonly integrity: {
    readonly algorithm: string;
    readonly digest: string;
  };
}

export interface ModuleValidationIssue {
  readonly code:
    | "INVALID_MANIFEST"
    | "INVALID_ID"
    | "INVALID_VERSION"
    | "INVALID_CONTRACT_VERSION"
    | "INVALID_ENTRYPOINT"
    | "INVALID_DEPENDENCY"
    | "INVALID_VERSION_RANGE"
    | "DUPLICATE_DEPENDENCY"
    | "DUPLICATE_CAPABILITY"
    | "DUPLICATE_PERMISSION"
    | "MISSING_RUNTIME"
    | "INVALID_INTEGRITY";
  readonly field: string;
  readonly message: string;
}

const idPattern = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?$/;
const versionRangePattern = /^(?:\*|(?:\^|~)?(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every(item => typeof item === "string");
}

function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length;
}

export function validateModuleManifest(
  manifest: SystemModuleManifest
): readonly ModuleValidationIssue[] {
  const issues: ModuleValidationIssue[] = [];
  const input: unknown = manifest;
  if (!isRecord(input)) {
    return [{ code: "INVALID_MANIFEST", field: "manifest", message: "Manifest must be an object" }];
  }

  const add = (code: ModuleValidationIssue["code"], field: string, message: string): void => {
    issues.push({ code, field, message });
  };

  if (typeof input.id !== "string" || !idPattern.test(input.id)) {
    add("INVALID_ID", "id", "Module id must be a canonical lowercase identifier");
  }
  if (typeof input.version !== "string" || !versionPattern.test(input.version)) {
    add("INVALID_VERSION", "version", "Module version must use semantic version syntax");
  }
  if (typeof input.contractVersion !== "string" || !input.contractVersion.trim()) {
    add("INVALID_CONTRACT_VERSION", "contractVersion", "Contract version is required");
  }

  if (typeof input.entrypoint !== "string") {
    add("INVALID_ENTRYPOINT", "entrypoint", "Entrypoint must be a safe relative path");
  } else {
    const segments = input.entrypoint.split("/");
    if (
      !input.entrypoint.trim() ||
      input.entrypoint.startsWith("/") ||
      input.entrypoint.includes("\\") ||
      input.entrypoint.includes(":") ||
      input.entrypoint.includes("\0") ||
      segments.some(segment => !segment || segment === "." || segment === "..")
    ) {
      add("INVALID_ENTRYPOINT", "entrypoint", "Entrypoint must be a normalized relative path without traversal or platform-specific separators");
    }
  }

  if (!Array.isArray(input.dependencies)) {
    add("INVALID_DEPENDENCY", "dependencies", "Dependencies must be an array");
  } else {
    const dependencyIds: string[] = [];
    for (const [index, item] of input.dependencies.entries()) {
      if (
        !isRecord(item) ||
        typeof item.moduleId !== "string" ||
        !idPattern.test(item.moduleId) ||
        typeof item.versionRange !== "string" ||
        !versionRangePattern.test(item.versionRange) ||
        typeof item.optional !== "boolean"
      ) {
        add("INVALID_DEPENDENCY", `dependencies[${index}]`, "Dependency requires a valid moduleId, supported versionRange and boolean optional flag");
        continue;
      }
      dependencyIds.push(item.moduleId);
      if (!versionRangePattern.test(item.versionRange)) {
        add("INVALID_VERSION_RANGE", `dependencies[${index}].versionRange`, "Supported ranges are *, exact versions, ^major.minor.patch and ~major.minor.patch");
      }
    }
    if (hasDuplicates(dependencyIds) || (typeof input.id === "string" && dependencyIds.includes(input.id))) {
      add("DUPLICATE_DEPENDENCY", "dependencies", "Dependencies must be unique and cannot include the module itself");
    }
  }

  for (const field of ["capabilities", "requestedPermissions"] as const) {
    const value = input[field];
    if (!isStringArray(value) || value.some(item => !item.trim())) {
      add(field === "capabilities" ? "DUPLICATE_CAPABILITY" : "DUPLICATE_PERMISSION", field, `${field} must be an array of non-empty strings`);
    } else if (hasDuplicates(value)) {
      add(field === "capabilities" ? "DUPLICATE_CAPABILITY" : "DUPLICATE_PERMISSION", field, `${field} must be unique`);
    }
  }

  if (!isStringArray(input.supportedRuntimes) || input.supportedRuntimes.length === 0 || input.supportedRuntimes.some(value => !value.trim())) {
    add("MISSING_RUNTIME", "supportedRuntimes", "At least one non-empty supported runtime is required");
  }

  if (!isRecord(input.integrity) || typeof input.integrity.algorithm !== "string" || typeof input.integrity.digest !== "string") {
    add("INVALID_INTEGRITY", "integrity", "Integrity metadata must include an algorithm and digest");
  } else {
    const algorithm = input.integrity.algorithm.toLowerCase();
    const digest = input.integrity.digest;
    const expectedLength: Record<string, number> = { "sha256": 64, "sha-256": 64, "sha384": 96, "sha-384": 96, "sha512": 128, "sha-512": 128 };
    if (!(algorithm in expectedLength) || digest.length !== expectedLength[algorithm] || !/^[a-fA-F0-9]+$/.test(digest)) {
      add("INVALID_INTEGRITY", "integrity", "Integrity digest must be hexadecimal and match a supported SHA-256, SHA-384 or SHA-512 algorithm");
    }
  }

  return issues;
}
