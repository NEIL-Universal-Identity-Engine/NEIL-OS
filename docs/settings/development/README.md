# Development

Status: proposed engineering governance index.

## Engineering discipline
Architecture first; explicit requirements and contracts; scoped implementation; root-cause analysis; isolated and integration testing; evidence-based verification; deviation reporting.

## Core contracts
- [Universal Adapter Contract](../operating-system/adapter-contract.md)
- [Version & Compatibility Contract](VERSION-COMPATIBILITY-CONTRACT.md)
- [Release Policy](RELEASE-POLICY.md)

## Versioning
Components may use independent semantic versions. Declare API, schema, protocol, capability and security-policy compatibility ranges. Reject incompatible combinations before activation.

## Quality gates
Typecheck, unit tests, integration tests, security/dependency checks, build/package validation and documented manual acceptance tests as applicable. Passing one gate does not imply all other gates passed.

## Change control
Do not merge or deploy without explicit approval. Preserve existing functionality. Document assumptions, limitations, migrations and rollback/reconciliation strategy.
