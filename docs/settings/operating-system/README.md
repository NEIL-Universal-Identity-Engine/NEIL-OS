# Operating System

Status: proposed NEIL OS operating-environment contract index.

NEIL OS is a Universal Application Operating Environment above host operating systems and cloud runtimes in its initial scope. It is not initially a native kernel or a replacement for Android or Windows.

## Operating responsibilities
Application Runtime, System Registry, Lifecycle Manager, Compatibility Engine, Resource & Permission Manager, Package Management, Diagnostics and future Desktop Shell.

## Core contracts
- [Operating Contract](operating-contract.md)
- [Resource & Compute Contract](resource-compute-contract.md)
- [Universal Adapter Contract](adapter-contract.md)

## Execution boundary
An application or module must declare identity, version, dependencies, capabilities, permissions and lifecycle requirements. Validate integrity, compatibility and authorization before activation. Track lifecycle state and report execution only with observable evidence.

## Resource boundary
Resource requests declare type, limits, duration and capabilities. Measure actual capacity only through authorized platform interfaces. Access to an AI service does not imply direct access to physical GPU or VRAM.
