export {
  validateModuleManifest
} from "./contracts/module.js";
export type {
  ModuleDependency,
  ModuleLifecycleState,
  ModuleValidationIssue,
  SystemModuleManifest
} from "./contracts/module.js";
export {
  ModuleRegistry,
  ModuleRegistryError
} from "./registry/module-registry.js";
export {
  ModuleLifecycleManager,
  LifecycleError
} from "./lifecycle/lifecycle-manager.js";
export type { ActivationGate, LifecycleErrorCode } from "./lifecycle/lifecycle-manager.js";
