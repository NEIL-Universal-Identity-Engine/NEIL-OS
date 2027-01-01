import type { ModuleLifecycleState } from "../contracts/module.js";

export type LifecycleErrorCode = "INVALID_TRANSITION" | "INTEGRITY_REJECTED" | "AUTHORIZATION_REJECTED";

export class LifecycleError extends Error {
  constructor(readonly code: LifecycleErrorCode, message: string) {
    super(message);
    this.name = "LifecycleError";
  }
}

export interface ActivationGate {
  verifyIntegrity(moduleId: string): Promise<boolean>;
  authorizeActivation(moduleId: string, requestedPermissions: readonly string[]): Promise<boolean>;
}

const transitions: Readonly<Record<ModuleLifecycleState, readonly ModuleLifecycleState[]>> = {
  registered: ["validated", "failed", "retired"],
  validated: ["ready", "failed", "retired"],
  ready: ["starting", "degraded", "retired"],
  starting: ["running", "failed", "degraded"],
  running: ["degraded", "stopping"],
  degraded: ["ready", "stopping", "failed"],
  stopping: ["stopped", "failed"],
  stopped: ["ready", "retired"],
  failed: ["retired"],
  retired: []
};

export class ModuleLifecycleManager {
  readonly #states = new Map<string, ModuleLifecycleState>();

  register(moduleId: string): void {
    if (this.#states.has(moduleId)) {
      throw new LifecycleError("INVALID_TRANSITION", `Lifecycle already exists: ${moduleId}`);
    }
    this.#states.set(moduleId, "registered");
  }

  getState(moduleId: string): ModuleLifecycleState | undefined {
    return this.#states.get(moduleId);
  }

  transition(moduleId: string, next: ModuleLifecycleState): void {
    const current = this.#states.get(moduleId);
    if (!current || !transitions[current].includes(next)) {
      throw new LifecycleError(
        "INVALID_TRANSITION",
        `Invalid lifecycle transition for ${moduleId}: ${current ?? "unknown"} -> ${next}`
      );
    }
    this.#states.set(moduleId, next);
  }

  async authorizeAndPrepare(
    moduleId: string,
    requestedPermissions: readonly string[],
    gate: ActivationGate
  ): Promise<void> {
    const current = this.#states.get(moduleId);
    if (current !== "validated") {
      throw new LifecycleError("INVALID_TRANSITION", `Module must be validated before preparation: ${moduleId}`);
    }
    if (!(await gate.verifyIntegrity(moduleId))) {
      this.#states.set(moduleId, "failed");
      throw new LifecycleError("INTEGRITY_REJECTED", `Integrity verification failed: ${moduleId}`);
    }
    if (!(await gate.authorizeActivation(moduleId, requestedPermissions))) {
      this.#states.set(moduleId, "failed");
      throw new LifecycleError("AUTHORIZATION_REJECTED", `Activation was not authorized: ${moduleId}`);
    }
    this.#states.set(moduleId, "ready");
  }
}
