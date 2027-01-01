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
    | "INVALID_ID"
    | "INVALID_VERSION"
    | "INVALID_CONTRACT_VERSION"
    | "INVALID_ENTRYPOINT"
    | "DUPLICATE_DEPENDENCY"
    | "DUPLICATE_CAPABILITY"
    | "DUPLICATE_PERMISSION"
    | "MISSING_RUNTIME"
    | "INVALID_INTEGRITY";
  readonly field: string;
  readonly message: string;
}

const idPattern = /^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/;
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;

export function validateModuleManifest(
  manifest: SystemModuleManifest
): readonly ModuleValidationIssue[] {
  const issues: ModuleValidationIssue[] = [];
  if (!idPattern.test(manifest.id)) {
    issues.push({ code: "INVALID_ID", field: "id", message: "Module id must be a canonical lowercase identifier" });
  }
  if (!versionPattern.test(manifest.version)) {
    issues.push({ code: "INVALID_VERSION", field: "version", message: "Module version must be semantic version syntax" });
  }
  if (!manifest.contractVersion.trim()) {
    issues.push({ code: "INVALID_CONTRACT_VERSION", field: "contractVersion", message: "Contract version is required" });
  }
  if (!manifest.entrypoint.trim() || manifest.entrypoint.startsWith("/") || manifest.entrypoint.includes("..")) {
    issues.push({ code: "INVALID_ENTRYPOINT", field: "entrypoint", message: "Entrypoint must be a non-empty relative path without traversal" });
  }
  const dependencies = manifest.dependencies.map(item => item.moduleId);
  if (new Set(dependencies).size !== dependencies.length || dependencies.includes(manifest.id)) {
    issues.push({ code: "DUPLICATE_DEPENDENCY", field: "dependencies", message: "Dependencies must be unique and cannot include the module itself" });
  }
  if (new Set(manifest.capabilities).size !== manifest.capabilities.length) {
    issues.push({ code: "DUPLICATE_CAPABILITY", field: "capabilities", message: "Capabilities must be unique" });
  }
  if (new Set(manifest.requestedPermissions).size !== manifest.requestedPermissions.length) {
    issues.push({ code: "DUPLICATE_PERMISSION", field: "requestedPermissions", message: "Requested permissions must be unique" });
  }
  if (manifest.supportedRuntimes.length === 0 || manifest.supportedRuntimes.some(value => !value.trim())) {
    issues.push({ code: "MISSING_RUNTIME", field: "supportedRuntimes", message: "At least one supported runtime is required" });
  }
  if (!manifest.integrity.algorithm.trim() || !manifest.integrity.digest.trim()) {
    issues.push({ code: "INVALID_INTEGRITY", field: "integrity", message: "Integrity algorithm and digest are required" });
  }
  return issues;
}
