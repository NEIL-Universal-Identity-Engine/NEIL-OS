# Technology and Packaging Reference

Status: conceptual reference, not implemented or approved as a fixed technology selection.

## Purpose

NEIL OS is a Universal Application Operating Environment, initially operating above existing host operating systems and cloud runtimes. It is not a native kernel or a replacement for Android or Windows in its initial scope.

## Technology candidates

| Layer | Candidate | Purpose |
| --- | --- | --- |
| Core runtime | TypeScript; Rust for evaluated native modules | Lifecycle, registry and runtime services |
| Web environment | HTML, CSS, JavaScript, WebAssembly | Browser application interface |
| System registry | JSON manifests; SQL storage | Metadata and persistent state |
| Identity and trust | NUIE | Authentication, authorization and trust |
| Android client | Kotlin, Android SDK | Native Android application |
| Desktop client | Platform-native or cross-platform framework, subject to evaluation | Desktop integration |
| Application SDK | TypeScript; potentially Rust | Application development |
| Package system | ZIP-compatible container with proposed .neilapp extension | Application distribution |

Technology choices remain subject to compatibility, security, performance and maintenance evaluation. No language is mandatory for all components.

## Proposed application package

A future NEIL Application Package Specification may use a ZIP-compatible archive with the proposed extension .neilapp. The extension is a project convention, not an existing standard or implemented installer.

Illustrative structure:

```text
example.neilapp
├── manifest.json
├── runtime/
│   └── main.js
├── assets/
│   └── icon.png
├── permissions.json
└── integrity.json
```

The manifest should declare package identity, version, runtime, entrypoint, compatibility and requested permissions. Before activation, the runtime must validate package structure, integrity, compatibility and authorization. Untrusted archive extraction and executable loading require isolation and explicit security controls.

## Distribution boundaries

- Web: browser-compatible assets and optionally WebAssembly.
- Android: APK for installation and AAB for supported store distribution.
- Desktop: platform-specific packages such as EXE/MSI, DMG or AppImage, depending on target.
- NEIL package: proposed portable application container, subject to runtime compatibility.
- ZIP: archive container only; not an operating environment or executable by itself.

## Implementation gates

Define a versioned manifest schema, package validation rules, trust and signing policy, runtime isolation, installation lifecycle, and compatibility tests before accepting executable packages. Do not claim package execution support until implemented and verified.
