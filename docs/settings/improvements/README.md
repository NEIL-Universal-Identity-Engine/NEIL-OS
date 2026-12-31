# Improvements & Recovery

Status: proposed governance guidance.

## Purpose
Provide a controlled path for improving the system and correcting defects without uncontrolled patching or regressions.

## Required workflow
1. Record the observed symptom, affected version and reproducible evidence.
2. Classify severity, impact, scope and affected contracts.
3. Investigate root cause before changing code or configuration.
4. Propose the smallest safe corrective change and identify regression risks.
5. Validate in isolation, then integration, then user-facing behavior where applicable.
6. Deploy only after required approval and a recovery plan.
7. Verify post-change behavior and record evidence.

## Recovery requirements
- Maintain known-good configuration or artifact references.
- Prefer reversible, bounded changes.
- Use checkpoints and idempotent operations where applicable.
- Do not blindly roll back stateful data after new transactions have been accepted; reconcile state first.
- Record incident timeline, cause, remediation and follow-up actions.

## Prohibited shortcuts
No speculative patching, silent scope expansion, deletion of validated functionality, or claims of success without test evidence.
