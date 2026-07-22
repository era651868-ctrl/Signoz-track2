# Architecture Overview

```mermaid
flowchart LR
    A[Agent workflow] --> B[SignalForge API]
    B --> C[Telemetry simulator]
    B --> D[Dashboard UI]
    C --> E[Trace / metric / log stream]
    E --> F[SigNoz or OTEL collector]
    F --> G[Dashboards and alerts]
```

This project is designed to show how an autonomous system can expose operational signals in a way that is easy for humans to interpret, and easy to connect to a real observability backend.
