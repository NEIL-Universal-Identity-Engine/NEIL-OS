import { describe, expect, it } from "vitest";
import {
  ModuleLifecycleManager,
  ModuleRegistry,
  ModuleRegistryError,
  validateModuleManifest,
  type SystemModuleManifest
} from "../src/index.js";

const manifest = (id: string, dependencies: SystemModuleManifest["dependencies"] = []): SystemModuleManifest => ({
  id,
  version: "1.0.0",
  contractVersion: "1",
  entrypoint: "runtime/main.js",
  dependencies,
  capabilities: ["app.lifecycle"],
  requestedPermissions: [],
  supportedRuntimes: ["web"],
  integrity: { algorithm: "sha256", digest: "placeholder-digest" }
});

describe("NEIL OS foundation", () => {
  it("validates canonical module manifests", () => {
    expect(validateModuleManifest(manifest("app-shell"))).toEqual([]);
  });

  it("rejects path traversal and duplicate capabilities", () => {
    const invalid = {
      ...manifest("unsafe"),
      entrypoint: "../escape.js",
      capabilities: ["device.read", "device.read"]
    };
    const codes = validateModuleManifest(invalid).map(issue => issue.code);
    expect(codes).toContain("INVALID_ENTRYPOINT");
    expect(codes).toContain("DUPLICATE_CAPABILITY");
  });

  it("rejects duplicate registration and missing required dependencies", () => {
    const registry = new ModuleRegistry();
    registry.register(manifest("shell"));
    expect(() => registry.register(manifest("shell"))).toThrow(ModuleRegistryError);
    registry.register(manifest("desktop", [{ moduleId: "missing", versionRange: "^1.0.0", optional: false }]));
    expect(() => registry.planActivation("desktop")).toThrow("Required dependency is not registered");
  });

  it("plans dependencies before dependants and ignores missing optional dependencies", () => {
    const registry = new ModuleRegistry();
    registry.register(manifest("runtime"));
    registry.register(manifest("shell", [
      { moduleId: "runtime", versionRange: "^1.0.0", optional: false },
      { moduleId: "theme", versionRange: "^1.0.0", optional: true }
    ]));
    expect(registry.planActivation("shell")).toEqual(["runtime", "shell"]);
  });

  it("requires independent integrity and authority gates before ready", async () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("shell");
    lifecycle.transition("shell", "validated");
    const denied = {
      verifyIntegrity: async () => true,
      authorizeActivation: async () => false
    };
    await expect(lifecycle.authorizeAndPrepare("shell", [], denied)).rejects.toThrow("not authorized");
    expect(lifecycle.getState("shell")).toBe("failed");
  });

  it("does not permit direct registered-to-running or retired reactivation", () => {
    const lifecycle = new ModuleLifecycleManager();
    lifecycle.register("shell");
    expect(() => lifecycle.transition("shell", "running")).toThrow();
    lifecycle.transition("shell", "retired");
    expect(() => lifecycle.transition("shell", "ready")).toThrow();
  });
});
