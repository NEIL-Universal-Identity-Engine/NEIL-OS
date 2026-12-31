# Security & Trust Contract

Status: proposed; requires review before implementation.

## Authority
Root Authority retains ultimate authority. NUIE validates identity and authorization evidence. NEILTzy AI, NEIL OS modules and adapters must not grant themselves privileges.

## Access control
Every privileged operation must identify its actor, requested action, target resource, scope, audience and authorization evidence. Enforce least privilege, explicit grants, expiry and revocation. Deny by default when evidence is absent, invalid, expired or ambiguous.

## Integrity and execution
Verify package/module integrity and compatibility before activation. Untrusted content must not execute with ambient authority. Isolate workloads and constrain resource access.

## Credentials
Secrets and private keys must never be committed to repositories or exposed in client bundles, logs or diagnostics. Define secure provisioning, rotation and revocation before production use.

## Audit
Record security-relevant events with actor, action, target, decision, timestamp, correlation identifier and outcome. Protect audit delivery and storage; avoid recording raw secrets or unnecessary personal data.

## Failure behavior
Fail closed on trust or authorization uncertainty. Recovery must preserve auditability and must not silently widen permissions.
