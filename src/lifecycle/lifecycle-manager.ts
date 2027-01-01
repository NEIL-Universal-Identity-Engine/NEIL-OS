import type { ModuleLifecycleState } from "../contracts/module.js";

export type LifecycleErrorCode =
  | "INVALID_TRANSITION"
  | "INTEGRITY_REJECTED"
  | "AUTHORIZATION_REJECTED"
  | "GATE_FAILURE"
  | "PREPARATION_IN_PROGRESS";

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
  validated: ["failed", "retired"],
  ready: ["starting", "degraded", "retired"],
  starting: ["running", "failed", "degraded"],
  running: ["degraded", "stopping"],
  degraded: ["stopping", "failed"],
  stopping: ["stopped", "failed"],
  stopped: ["retired"],
  failed: ["retired"],
  retired: []
};

export class ModuleLifecycleManager {
  readonly #states = new Map<string, ModuleLifecycleState>();
  readonly #requestedPermissions = new Map<string, readonly string[]>();
  readonly #preparing = new Set<string>();

  /**
   * Register from the trusted, validated registry record. Permissions are
   * snapshotted here so preparation cannot substitute a caller-provided list.
   */
  register(moduleId: string, requestedPermissions: readonly string[] = []): void {
    if (this.#states.has(moduleId)) {
      throw new LifecycleError("INVALID_TRANSITION", `Lifecycle already exists: ${moduleId}`);
    }
    if (requestedPermissions.some(permission => !permission.trim()) ||
        new Set(requestedPermissions).size !== requestedPermissions.length) {
      throw new LifecycleError("INVALID_TRANSITION", `Invalid declared permissions for module: ${moduleId}`);
    }
    this.#states.set(moduleId, "registered");
    this.#requestedPermissions.set(moduleId, [...requestedPermissions]);
  }

  getState(moduleId: string): ModuleLifecycleState | undefined {
    return this.#states.get(moduleId);
  }

  transition(moduleId: string, next: ModuleLifecycleState): void {
    const current = this.#states.get(moduleId);
    if (!current || this.#preparing.has(moduleId) || !transitions[current].includes(next)) {
      throw new LifecycleError(
        "INVALID_TRANSITION",
        `Invalid lifecycle transition for ${moduleId}: ${current ?? "unknown"} -> ${next}`
      );
    }
    this.#states.set(moduleId, next);
  }

  /**
   * The only path into "ready". Re-runs both gates after validated,
   * degraded or stopped states; gate exceptions fail closed.
   */
  async authorizeAndPrepare(
    moduleId: string,
    gate: ActivationGate
  ): Promise<void> {
    const current = this.#states.get(moduleId);
    const preparableStates: readonly ModuleLifecycleState[] = ["validated", "degraded", "stopped"];
    if (!current || !preparableStates.includes(current)) {
      throw new LifecycleError("INVALID_TRANSITION", `Module cannot be prepared from state ${current ?? "unknown"}: ${moduleId}`);
    }
    if (this.#preparing.has(moduleId)) {
      throw new LifecycleError("PREPARATION_IN_PROGRESS", `Preparation is already in progress: ${moduleId}`);
    }

    this.#preparing.add(moduleId);
    try {
      if (!(await gate.verifyIntegrity(moduleId))) {
        throw new LifecycleError("INTEGRITY_REJECTED", `Integrity verification failed: ${moduleId}`);
      }
      const declaredPermissions = this.#requestedPermissions.get(moduleId) ?? [];
      if (!(await gate.authorizeActivation(moduleId, [...declaredPermissions]))) {
        throw new LifecycleError("AUTHORIZATION_REJECTED", `Activation was not authorized: ${moduleId}`);
      }
      this.#states.set(moduleId, "ready");
    } catch (error) {
      this.#states.set(moduleId, "failed");
      if (error instanceof LifecycleError) throw error;
      throw new LifecycleError("GATE_FAILURE", `Activation gate failed closed for ${moduleId}: ${error instanceof Error ? error.message : "unknown gate error"}`);
    } finally {
      this.#preparing.delete(moduleId);
    }
  }
}
