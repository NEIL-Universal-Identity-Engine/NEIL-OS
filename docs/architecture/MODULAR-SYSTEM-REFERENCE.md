# Modular System Reference

Status: proposed, not implemented.

NEIL OS uses a modular operating-environment architecture. A system module has a unique identity, version, responsibility, explicit contract, declared dependencies, capabilities, permissions and lifecycle. A module may contain multiple source files or native binaries. Programming-language modules, system modules and distribution packages are distinct concepts.

Core module candidates: runtime, registry, lifecycle, compatibility, resources, permissions, diagnostics, package management and display. NUIE remains the identity and trust boundary; adapters integrate external capabilities.

Module activation requires dependency, compatibility, integrity and authorization validation. No implicit privilege inheritance, circular activation, or unverified execution. Modules may be independently versioned and updated only through compatibility checks and controlled lifecycle transitions. Failure isolation and rollback must be designed before dynamic replacement.

Proposed manifest fields: id, version, contract version, entrypoint, dependencies, capabilities, permissions, runtime constraints, integrity metadata. Package formats may carry modules but do not define their execution semantics.

Initial implementation priority: static registry and manifest validation before dynamic loading or installation. Test dependency resolution, invalid manifests, unauthorized capabilities and failure isolation.
