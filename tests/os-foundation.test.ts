import { describe, expect, it } from "vitest";
import {
  LifecycleError,
  ModuleLifecycleManager,
  ModuleRegistry,
  ModuleRegistryError,
  validateModuleManifest,
  type SystemModuleManifest
} from "../src/index.js";

const digest = "a".repeat(64);
const manifest = (id: string, dependencies: SystemModuleManifest["dependencies"] = [], version = "1.0.0"): SystemModuleManifest => ({
  id,
  version,
  contractVersion: "1",
  entrypoint: "runtime/main.js",
  dependencies,
  capabilities: ["app.lifecycle"],
  requestedPermissions: [],
  supportedRuntimes: ["web"],
  integrity: { algorithm: "sha256", digest }
});

const passingGate = {
  verifyIntegrity: async () => true,
  authorizeActivation: async () => true
};

describe("NEIL OS foundation", () => {
  it("validates canonical module manifests and rejects malformed runtime input", () => {
    expect(validateModuleManifest(manifest("app-shell"))).toEqual([]);
    expect(validateModuleManifest(null as unknown as SystemModuleManifest).map(issue => issue.code)).toContain("INVALID_MANIFEST");
  });

  it("rejects traversal across POSIX and Windows path forms", () => {
    for (const entrypoint of ["../escape.js", "..\\escape.js", "C:\\runtime\\main.js", "/absolute/main.js", "runtime//main.js"]) {
      const codes = validateModuleManifest({ ...manifest("unsafe"), entrypoint }).map(issue => issue.code);
      expect(codes).toContain("INVALID_ENTRYPOINT");
    }
  });

  it("rejects duplicate capabilities, malformed dependency ranges and invalid digest metadata", () => {
    const invalid = {
      ...manifest("unsafe", [{ moduleId: "runtime", versionRange: "latest", optional: false }]),
      capabilities: ["device.read", "device.read"],
      integrity: { algorithm: "sha256", digest: "placeholder-digest" }
    };
    const codes = validateModuleManifest(invalid).map(issue => issue.code);
    expect(codes).toContain("INVALID_VERSION_RANGE");
    expect(codes).toContain("DUPLICATE_CAPABILITY");
    expect(codes).toContain("INVALID_INTEGRITY");
  });

  it("rejects duplicate registration and missing required dependencies", () => {
    const registry = new ModuleRegistry();
    registry.register(manifest("shell"));
    expect(() => registry.register(manifest("shell"))).toThrow(ModuleRegistryError);
    registry.register(manifest("desktop", [{ moduleId: "missing", versionRange: "^1.0.0", optional: false }]));
    expect(() => registry.planActivation("desktop")).toThrow("Required dependency is not registered");
  });

  it("plans compatible dependencies before dependants and ignores missing optional dependencies", () => {
    const registry = new ModuleRegistry();
    registry.register(manifest("runtime", [], "1.4.2"));
    registry.register(manifest("shell", [
      { moduleId: "runtime", versionRange: "^1.2.0", optional: false },
      { moduleId: "theme", versionRange: "^1.0.0", optional: true }
    ]));
    expect(registry.planActivation("shell")).toEqual(["runtime", "shell"]);
  });

  it("rejects a registered dependency whose version does not satisfy the required range", () => {
    const registry = new ModuleRegistry();
    registry.register(manifest("runtime", [], "2.0.0"));
    registry.register(manifest("shell", [{ moduleId: "runtime", versionRange: "^1.0.0", optional: false }]));
    expect(() => registry.planActivation("shell")).toThrow("does not satisfy");
    try {
      registry.planActivation("shell");
    } catch (error) {
      expect(error).toMatchObject({ code: "DEPENDENCY_VERSION_MISMATCH" });
    }
  });

  it("does not permit callers to transition directly into ready", async () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("shell");
    lifecycle.transition("shell", "validated");
    expect(() => lifecycle.transition("shell", "ready")).toThrow(LifecycleError);
    await lifecycle.authorizeAndPrepare("shell", passingGate);
    expect(lifecycle.getState("shell")).toBe("ready");
  });

  it("fails closed when integrity verification rejects or throws", async () => {
    const rejected = new ModuleLifecycleManager();
    rejected.register("rejected");
    rejected.transition("rejected", "validated");
    await expect(rejected.authorizeAndPrepare("rejected", {
      verifyIntegrity: async () => false,
      authorizeActivation: async () => true
    })).rejects.toMatchObject({ code: "INTEGRITY_REJECTED" });
    expect(rejected.getState("rejected")).toBe("failed");

    const thrown = new ModuleLifecycleManager();
    thrown.register("thrown");
    thrown.transition("thrown", "validated");
    await expect(thrown.authorizeAndPrepare("thrown", {
      verifyIntegrity: async () => { throw new Error("verifier unavailable"); },
      authorizeActivation: async () => true
    })).rejects.toMatchObject({ code: "GATE_FAILURE" });
    expect(thrown.getState("thrown")).toBe("failed");
  });

  it("fails closed when authorization rejects or throws", async () => {
    const rejected = new ModuleLifecycleManager();
    rejected.register("rejected");
    rejected.transition("rejected", "validated");
    await expect(rejected.authorizeAndPrepare("rejected", {
      verifyIntegrity: async () => true,
      authorizeActivation: async () => false
    })).rejects.toMatchObject({ code: "AUTHORIZATION_REJECTED" });
    expect(rejected.getState("rejected")).toBe("failed");

    const thrown = new ModuleLifecycleManager();
    thrown.register("thrown");
    thrown.transition("thrown", "validated");
    await expect(thrown.authorizeAndPrepare("thrown", {
      verifyIntegrity: async () => true,
      authorizeActivation: async () => { throw new Error("authority unavailable"); }
    })).rejects.toMatchObject({ code: "GATE_FAILURE" });
    expect(thrown.getState("thrown")).toBe("failed");
  });

  it("prevents concurrent preparation and re-runs gates before recovery", async () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("shell", ["app.lifecycle"]);
    lifecycle.transition("shell", "validated");
    let release!: () => void;
    const gate = {
      verifyIntegrity: () => new Promise<boolean>(resolve => { release = () => resolve(true); }),
      authorizeActivation: async () => true
    };
    const pending = lifecycle.authorizeAndPrepare("shell", gate);
    await expect(lifecycle.authorizeAndPrepare("shell", passingGate)).rejects.toMatchObject({ code: "PREPARATION_IN_PROGRESS" });
    release();
    await pending;
    lifecycle.transition("shell", "degraded");
    await lifecycle.authorizeAndPrepare("shell", passingGate);
    expect(lifecycle.getState("shell")).toBe("ready");
  });

  it("authorizes only the permission snapshot supplied at trusted registration", async () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("storage-module", ["storage.read"]);
    lifecycle.transition("storage-module", "validated");
    let observed: readonly string[] = [];
    await lifecycle.authorizeAndPrepare("storage-module", {
      verifyIntegrity: async () => true,
      authorizeActivation: async (_moduleId, permissions) => {
        observed = permissions;
        return true;
      }
    });
    expect(observed).toEqual(["storage.read"]);
    expect(lifecycle.getState("storage-module")).toBe("ready");
  });

  it("does not permit direct registered-to-running or retired reactivation", () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("shell");
    expect(() => lifecycle.transition("shell", "running")).toThrow();
    lifecycle.transition("shell", "retired");
    expect(() => lifecycle.transition("shell", "ready")).toThrow();
  });
});
