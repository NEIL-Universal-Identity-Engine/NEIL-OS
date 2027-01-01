# NEIL Software Foundation — Universal Architecture Contract

**Status:** Architecture baseline proposed for review. This document defines boundaries and acceptance requirements; it does not claim that all listed components are implemented.

## 1. Purpose and scope

NEIL Software Foundation (NSF) is the reusable software infrastructure layer used to construct, validate, integrate and operate software modules within NEIL OS. It provides common contracts and runtime services rather than a visual project dashboard.

The initial target is a portable application runtime above existing host operating systems and cloud runtimes. NSF is not initially a native kernel, hardware abstraction layer, firmware, hypervisor, or replacement for Android, Windows, Linux, or cloud infrastructure.

## 2. System ownership boundaries

- **NEIL Software Foundation:** common module contracts, registry, lifecycle primitives, runtime service interfaces and engineering verification.
- **NEIL OS:** application operating environment, application lifecycle policy, resource coordination and user-facing operating shell.
- **NEILTzy Core:** intelligence, reasoning and decision support. It does not own runtime process execution or grant itself authority.
- **Mells Compute Engine:** a separate compute engine. Its internal design and invocation semantics remain unspecified until its approved contract is supplied.
- **NUIE:** identity, authentication, authorization and trust boundary. Root Authority remains the ultimate authority.
- **Universal Adapter:** maps external input/process/output capabilities and compatibility. It must not rewrite a connected system's internal execution path.
- **Host platform:** supplies actual operating-system, hardware, cloud, network and persistence primitives.

No component may silently assume another component's authority.

## 3. Architecture layers

### Layer A — Contract and identity foundation
- System/module identity and registry schema.
- Versioned interfaces, schemas and compatibility policy.
- Capability declarations and explicit dependency graph.
- Input/output envelope and correlation identifiers.
- Error taxonomy and lifecycle contract.

### Layer B — Coordination foundation
- System Kernel: coordinates the software runtime's internal services; not a native hardware kernel.
- System Bus: typed, bounded communication between modules.
- Lifecycle Manager: registration, validation, preparation, readiness, running, stopping, failure and retirement.
- Process Manager: process/task lifecycle and supervision.

### Layer C — Execution and resources
- Runtime Host: controlled execution of supported module types.
- Scheduler / Compute Manager: queueing and allocation policy for compute work.
- Resource Manager: quotas and leases for CPU time, memory, storage, concurrency and I/O.
- Memory Manager: runtime-managed memory budgets and lifecycle accounting; not physical RAM controller.
- Storage Manager: abstract storage interface, metadata, durability and recovery policies; host persistence remains external.
- I/O Controller: typed input and output ports, stream boundaries, validation and backpressure.

### Layer D — Trust and compatibility
- Security Controller: policy enforcement point consuming trusted authorization decisions.
- NUIE connector: obtains identity and scoped authorization decisions; never self-issues grants.
- Compatibility Engine: evaluates runtime, protocol, contract version and declared capability compatibility.
- Universal Adapter connector: translates external protocol/schema boundaries under explicit adapter contracts.
- Isolation boundary: prevents one module from directly accessing another module's private state or host resources without authorization.

### Layer E — Engineering and operations
- Build/compiler pipeline for declared target runtimes.
- Package and artifact manifest; signing and provenance are required before trusted installation.
- Test harness: unit, contract, integration, compatibility, security and failure-injection tests.
- Diagnostics: structured logs, metrics, traces and health signals.
- Recovery Manager: bounded restart, rollback and reconciliation policies.
- Developer tooling and optional visual workspace.

## 4. Universal module contract

Every module must declare at minimum:
- stable module ID and semantic version;
- contract version and interface identifiers;
- responsibility and ownership boundary;
- entrypoint or service binding appropriate to its runtime;
- required and optional dependencies with version constraints;
- provided and required capabilities;
- requested permissions, distinct from granted permissions;
- supported runtimes and platform constraints;
- integrity/provenance metadata;
- lifecycle hooks and health/diagnostic contract;
- resource requirements and limits;
- input/output schemas and error behavior.

A declaration is not proof. Requested permissions are not grants. Integrity metadata is not successful verification. A module cannot authorize itself.

## 5. Universal input-process-output contract

The standard flow is:

1. **Input:** receive a typed envelope with source identity, correlation ID, schema/version, timestamp where meaningful, payload reference and trust context.
2. **Validate:** enforce size, shape, encoding, schema, capability and authorization requirements before processing.
3. **Resolve:** identify the target module/service and verify dependency, compatibility and lifecycle readiness.
4. **Process:** invoke only through an authorized runtime boundary with bounded resource allocation and cancellation/deadline semantics.
5. **Output:** return a typed envelope correlated to the input, with outcome, schema/version, payload or reference, diagnostics and provenance.
6. **Observe:** emit structured audit and telemetry without leaking secrets or private payloads.
7. **Recover:** classify failures and apply only pre-authorized retry, compensation, restart or rollback policies.

The contract must support synchronous request/response and asynchronous event/stream patterns without assuming every device or system uses the same transport.

## 6. Required invariants

- Fail closed when identity, authorization, integrity or compatibility cannot be established.
- Least privilege; permissions are scoped, explicit, revocable and auditable.
- No implicit privilege inheritance or module self-authorization.
- No dynamic code execution before integrity, authorization and isolation gates are implemented and tested.
- No circular required dependencies.
- No unbounded queues, resource allocations, retries or payload sizes.
- No success status without observable verification.
- Preserve external systems' internal paths; adapters operate at declared boundaries.
- Version changes require compatibility evaluation and migration policy.
- Failures are isolated; recovery is bounded and auditable.
- Secrets and sensitive payloads are excluded from ordinary logs.

## 7. Minimum conformance gates

A module or subsystem is not production-ready until it passes:
1. Manifest and schema validation.
2. Dependency and version compatibility tests.
3. Authorization and least-privilege tests.
4. Integrity/provenance verification tests.
5. Input validation, output correlation and error-contract tests.
6. Resource-bound and cancellation tests.
7. Isolation and failure-injection tests.
8. Diagnostics and audit tests.
9. Build reproducibility and artifact provenance checks.
10. End-to-end integration test on at least one supported runtime.

## 8. Implementation status

The existing NEIL OS foundation PR provides an initial TypeScript manifest validator, static registry, dependency activation planner and lifecycle state machine. These are the first executable primitives only.

The following remain unimplemented until separate contracts and tests are accepted: runtime host, system bus, process supervisor, scheduler, memory/storage/I/O services, resource quotas, isolation, trusted package installation, NUIE connector, adapter connector, diagnostics pipeline and recovery manager.

Mells Compute Engine integration is explicitly blocked on its approved compute contract. Its internals must not be inferred from the generic Compute Manager.

## 9. Delivery sequence

1. Stabilize contracts, identity, registry and lifecycle.
2. Add System Bus and typed I/O contract conformance.
3. Add process supervision and a minimal runtime host with no arbitrary plugin loading.
4. Add bounded resource interfaces and one safe storage implementation.
5. Add trusted authorization/integrity adapters and isolation before executable module installation.
6. Add build/package pipeline and conformance test harness.
7. Add diagnostics and bounded recovery.
8. Integrate NUIE and Universal Adapter through their approved contracts.
9. Integrate NEILTzy Core and Mells only through approved, versioned interfaces.
10. Prove the complete path with one harmless sample application before expanding supported module types.

Each stage must be reviewed and verified before the next stage is enabled.
