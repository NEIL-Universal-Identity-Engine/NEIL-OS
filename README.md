# NEIL-OS

Universal Developer Operating Environment and Future Operating System Architecture.

## Foundation

NEIL OS is initially an application operating environment above host operating systems and cloud runtimes, not a native kernel replacement.

The reusable software infrastructure contract is defined in [NEIL Software Foundation Architecture Contract](docs/architecture/NEIL-SOFTWARE-FOUNDATION-CONTRACT.md).

The current executable foundation is under review in the [initial runtime foundation pull request](https://github.com/NEIL-Universal-Identity-Engine/NEIL-OS/pull/3). It is an early registry and lifecycle foundation, not a complete runtime.

## Ownership boundaries

- NEIL OS owns application lifecycle and resource coordination.
- NEIL Software Foundation defines reusable software infrastructure contracts and runtime primitives.
- NUIE owns identity, authentication, authorization and trust decisions.
- NEILTzy Core provides intelligence and decision support.
- Mells Compute Engine remains a separate compute engine; integration is blocked on its approved contract.
- Universal Adapter handles external compatibility at declared boundaries.

See docs/architecture/ and docs/roadmap/ for architecture, security boundaries and staged implementation.