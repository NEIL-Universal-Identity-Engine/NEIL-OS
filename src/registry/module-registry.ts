import {
  validateModuleManifest,
  type SystemModuleManifest
} from "../contracts/module.js";

export type RegistryErrorCode =
  | "DUPLICATE_MODULE"
  | "INVALID_MANIFEST"
  | "DEPENDENCY_MISSING"
  | "DEPENDENCY_VERSION_MISMATCH"
  | "DEPENDENCY_CYCLE";

export class ModuleRegistryError extends Error {
  constructor(
    readonly code: RegistryErrorCode,
    message: string,
    readonly details: readonly string[] = []
  ) {
    super(message);
    this.name = "ModuleRegistryError";
  }
}

interface ParsedVersion {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly prerelease: readonly string[];
}

function parseVersion(value: string): ParsedVersion {
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?$/.exec(value);
  if (!match) throw new Error(`Invalid semantic version: ${value}`);
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split(".") : []
  };
}

function compareVersions(left: ParsedVersion, right: ParsedVersion): number {
  for (const key of ["major", "minor", "patch"] as const) {
    if (left[key] !== right[key]) return left[key] < right[key] ? -1 : 1;
  }
  if (left.prerelease.length === 0 && right.prerelease.length === 0) return 0;
  if (left.prerelease.length === 0) return 1;
  if (right.prerelease.length === 0) return -1;
  const length = Math.max(left.prerelease.length, right.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const a = left.prerelease[index];
    const b = right.prerelease[index];
    if (a === undefined) return -1;
    if (b === undefined) return 1;
    if (a === b) continue;
    const aNumeric = /^\d+$/.test(a);
    const bNumeric = /^\d+$/.test(b);
    if (aNumeric && bNumeric) return Number(a) < Number(b) ? -1 : 1;
    if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
    return a < b ? -1 : 1;
  }
  return 0;
}

function satisfiesVersionRange(versionText: string, range: string): boolean {
  if (range === "*") return true;
  const operator = range.startsWith("^") || range.startsWith("~") ? range[0] : "";
  const requested = parseVersion(operator ? range.slice(1) : range);
  const actual = parseVersion(versionText);
  const comparison = compareVersions(actual, requested);
  if (!operator) return comparison === 0;
  if (comparison < 0) return false;
  if (operator === "~") return actual.major === requested.major && actual.minor === requested.minor;
  if (requested.major > 0) return actual.major === requested.major;
  if (requested.minor > 0) return actual.major === 0 && actual.minor === requested.minor;
  return actual.major === 0 && actual.minor === 0 && actual.patch === requested.patch;
}

/**
 * Static registry only. It records metadata and computes activation order;
 * it never loads, evaluates or executes an entrypoint.
 */
export class ModuleRegistry {
  readonly #modules = new Map<string, SystemModuleManifest>();

  register(manifest: SystemModuleManifest): void {
    if (this.#modules.has(manifest.id)) {
      throw new ModuleRegistryError("DUPLICATE_MODULE", `Module already registered: ${manifest.id}`);
    }
    const issues = validateModuleManifest(manifest);
    if (issues.length > 0) {
      throw new ModuleRegistryError(
        "INVALID_MANIFEST",
        `Invalid manifest: ${manifest.id}`,
        issues.map(issue => `${issue.field}: ${issue.message}`)
      );
    }
    this.#modules.set(manifest.id, structuredClone(manifest));
  }

  get(moduleId: string): SystemModuleManifest | undefined {
    const manifest = this.#modules.get(moduleId);
    return manifest ? structuredClone(manifest) : undefined;
  }

  list(): readonly SystemModuleManifest[] {
    return [...this.#modules.values()].map(value => structuredClone(value));
  }

  planActivation(targetId: string): readonly string[] {
    if (!this.#modules.has(targetId)) {
      throw new ModuleRegistryError("DEPENDENCY_MISSING", `Unknown target module: ${targetId}`);
    }
    const ordered: string[] = [];
    const visiting = new Set<string>();
    const visited = new Set<string>();

    const visit = (id: string): void => {
      if (visited.has(id)) return;
      if (visiting.has(id)) {
        throw new ModuleRegistryError("DEPENDENCY_CYCLE", `Dependency cycle detected at ${id}`);
      }
      const manifest = this.#modules.get(id);
      if (!manifest) {
        throw new ModuleRegistryError("DEPENDENCY_MISSING", `Required dependency is not registered: ${id}`);
      }
      visiting.add(id);
      for (const dependency of manifest.dependencies) {
        const installed = this.#modules.get(dependency.moduleId);
        if (!installed) {
          if (dependency.optional) continue;
          throw new ModuleRegistryError(
            "DEPENDENCY_MISSING",
            `Required dependency is not registered: ${dependency.moduleId}`
          );
        }
        if (!satisfiesVersionRange(installed.version, dependency.versionRange)) {
          if (dependency.optional) continue;
          throw new ModuleRegistryError(
            "DEPENDENCY_VERSION_MISMATCH",
            `Dependency ${dependency.moduleId}@${installed.version} does not satisfy ${dependency.versionRange} required by ${id}`,
            [id, dependency.moduleId, installed.version, dependency.versionRange]
          );
        }
        visit(dependency.moduleId);
      }
      visiting.delete(id);
      visited.add(id);
      ordered.push(id);
    };

    visit(targetId);
    return ordered;
  }
}
