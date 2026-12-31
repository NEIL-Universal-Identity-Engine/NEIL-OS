# Security

Status: proposed policy index.

## Security objectives
Protect identity, integrity, availability, confidentiality and authority boundaries across the operating environment.

## Required controls
- Least privilege and explicit, scoped authorization.
- Root Authority retains ultimate authority; software and AI cannot self-grant privileges.
- NUIE is the identity/authentication/authorization trust boundary.
- Validate adapter identity, capabilities, contract compatibility and integrity before activation.
- Keep credentials, signing keys and tokens out of source control and logs.
- Use secure secret storage, rotation, revocation and environment separation.
- Fail closed when authorization or integrity checks cannot be completed.
- Protect audit records from unauthorized modification.
- Apply dependency review, vulnerability handling and secure release gates.

## Contract
The canonical security and trust model is [Security & Trust Contract](SECURITY-TRUST-CONTRACT.md).

Security review is mandatory for changes to authentication, authorization, package execution, secrets, data access, adapters or privileged operations.
