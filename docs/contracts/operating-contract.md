# Operating Contract

Status: proposed.

Applications must declare identity, version, dependencies, capabilities, permissions and lifecycle requirements before execution. The environment validates compatibility and authorization before activation.

Lifecycle: registered → validated → ready → active → stopped or failed. State changes must be observable and recoverable. An invalid or unauthorized application must not execute.
