import {
  validateModuleManifest,
  type SystemModuleManifest
} from "../contracts/module.js";

export type RegistryErrorCode =
  | "DUPLICATE_MODULE"
  | "INVALID_MANIFEST"
  | "DEPENDENCY_MISSING"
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
        if (!this.#modules.has(dependency.moduleId)) {
          if (dependency.optional) continue;
          throw new ModuleRegistryError(
            "DEPENDENCY_MISSING",
            `Required dependency is not registered: ${dependency.moduleId}`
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
