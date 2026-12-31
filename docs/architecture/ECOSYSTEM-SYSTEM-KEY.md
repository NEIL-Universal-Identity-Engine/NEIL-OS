# NEIL Ecosystem System Key

Status: proposed architectural reference; not implemented.

The ecosystem is organized into independent subsystems with explicit responsibilities and contracts. System key here means the canonical architectural classification, not a cryptographic key or authority credential.

| System key | Subsystem | Responsibility |
| --- | --- | --- |
| neiltzy | NEILTzy AI | Central intelligence, reasoning, AI orchestration and provider integration |
| neil-os | NEIL OS | Application operating environment, runtime, lifecycle, resources and compatibility |
| nuie | NUIE | Identity, authentication, authorization, trust and security governance |
| integration | Universal Integration Contracts | Versioned interoperability, adapters and capability boundaries |

Each subsystem owns its internal modules, versions, lifecycle and implementation. Cross-system communication requires explicit versioned contracts and authorized capabilities. NEILTzy cannot self-grant authority; NUIE governs identity and authorization. NEIL OS may host a NEILTzy client or service through a contract without absorbing its independent core.

Canonical hierarchy: ecosystem → subsystem → module → capability. Identifiers are proposed, not a finalized machine-readable registry schema. Future registry validation must reject duplicate identifiers, incompatible contracts and unauthorized dependencies.

No execution or integration is implied by this document.
