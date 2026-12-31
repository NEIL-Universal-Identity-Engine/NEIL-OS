# Version & Compatibility Contract

Status: proposed.

Components use independent semantic versions and explicit compatibility ranges. Registry entries declare API, schema, protocol and security-policy versions. Incompatible components must fail closed before execution.

A compatibility decision must consider:
- Component identity and version.
- Contract/API/schema versions.
- Dependencies and supported ranges.
- Required capabilities and permissions.
- Runtime constraints and security policy.
- Migration compatibility and release channel.

Migration and rollback require verified compatibility. Record the decision and evidence. Never infer compatibility solely because two components share a version number.
