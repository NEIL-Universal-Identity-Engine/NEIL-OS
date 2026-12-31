# NEIL OS Settings & Governance

Status: proposed documentation structure. This is a documentation menu, not an implemented settings UI or runtime controller.

This directory is the canonical documentation entry point for system policies, contracts and operational guidance. Keep the menu understandable while preserving detailed internal controls.

## Menu

1. [Improvements & Recovery](improvements/README.md) — defect intake, root-cause analysis, corrective changes, recovery and verification.
2. [Security](security/README.md) — trust boundaries, authorization, secure defaults, secrets, audit and incident handling.
3. [Privacy](privacy/README.md) — data classification, purpose limitation, minimization, retention, deletion and user transparency.
4. [Settings & Configuration](configuration/README.md) — configuration registry, policy precedence, validation, change control and rollback.
5. [Development](development/README.md) — engineering contracts, version compatibility, release gates and contribution discipline.
6. [Operating System](operating-system/README.md) — NEIL OS operating contracts, application lifecycle, resources and adapters.

## Governance rules

- Documentation status must distinguish proposed, approved, implemented and verified.
- A document does not grant runtime capability or authority.
- Changes to security, privacy, identity, permissions or data lifecycle require explicit review.
- Preserve existing behavior unless a scoped change is approved.
- No deployment, merge or privileged operation without the required approval.
- No success claim without reproducible verification evidence.

## Document ownership

NEIL OS owns its operating-environment contracts. NUIE owns identity and trust decisions. NEILTzy AI owns its independent intelligence architecture. Cross-system behavior is defined by explicit versioned contracts; this directory must not absorb ownership of other subsystems.
