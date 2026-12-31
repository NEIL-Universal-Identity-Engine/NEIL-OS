# NEILTzy AI System Structure

Status: architectural reference, saved for future implementation. No runtime implementation implied.

## Ecosystem position

NEILTzy AI is an independent major subsystem of the NEIL Ecosystem, alongside NEIL OS, NUIE and Universal Integration. Its system key is `neiltzy`. It is the Central AI Intelligence System, not synonymous with its own Core component.

## Fundamental components

1. NEILTzy Core: intelligence core, reasoning, decision-making and AI logic control.
2. Mells Compute Engine: the named compute engine within NEILTzy AI. Its detailed internal architecture, compute contracts, resource access and implementation are not yet specified here and must be confirmed before implementation.

## Supporting modules

- AI Orchestrator: task coordination and routing.
- Provider Manager: AI provider integration.
- Fallback Manager: provider failure recovery.
- Memory Manager: context and memory management.
- Task Manager: task lifecycle and prioritization.
- Tool Manager: tool selection and invocation through authorized contracts.
- Diagnostics: failure analysis.
- Verification: evidence-based result validation.
- Multimodal Engine: processing supported media and data.

## Boundaries

NEILTzy AI analyzes, reasons, orchestrates and verifies. NEIL OS owns operating environment and resource management. NUIE owns identity, authentication, authorization and trust governance. Root Authority retains ultimate authority. NEILTzy cannot grant itself privileges or claim execution without evidence from the authorized executing component.

Mells Compute Engine must not be conflated with NEIL OS Resource and Compute Manager. Any interaction with OS resources requires explicit contracts and authorization. No assumption of direct physical hardware access is made.

## Conceptual hierarchy

NEIL Ecosystem → NEILTzy AI → NEILTzy Core / Mells Compute Engine / Supporting Modules.

This is a planning reference. Existing NEILTzy implementation must be inspected before applying these structures. No rebuild, removal of existing functionality, deployment, or merge is authorized by this document.
