# SignalForge Command Center

SignalForge is a premium Track 2 hackathon submission for SigNoz that reframes agent observability as a decision-grade command center. Instead of treating telemetry as a passive log stream, it turns traces, latency, cost, and alerting into a single, trustworthy operating surface for modern autonomous systems.

live Deployment link : https://signoz-track2-production.up.railway.app/

YouTube demo : https://youtube.com/shorts/5ffMjV5UgD0?si=f3mnYJKXeP0t2c2z

Blog post : https://dev.to/uzair_43482468fbde1f12452/signalforge-building-a-real-time-agent-control-tower-with-opentelemetry-and-signoz-9h8

## Why this project is strong for judging
- Impact: helps teams detect agent degradation before it becomes user-visible.
- Creativity: presents observability as an executive control tower, not just a dashboard.
- Technical depth: includes simulated telemetry, a live API, and an OpenTelemetry-ready export path.
- SigNoz alignment: covers the core ideas of traces, metrics, logs, dashboards, and alerts.
- UX: the UI is polished and easy to explain in a live demo.
- Credibility: the experience is framed around practical decisions, tradeoffs, and a real operational story rather than generic AI-sounding language.

## What is included
- A live web dashboard for agent health, latency, token spend, and escalations
- Simulated telemetry that mimics real agent behavior over time
- A replayable incident drill to showcase alerting and response flow
- Deployment files for reproducible local runs
- An OpenTelemetry configuration example for connecting to a SigNoz-compatible collector

## Run locally
```bash
npm install
npm start
```

Then open http://localhost:3000.

## OpenTelemetry export example
You can also try the instrumentation example:
```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318/v1/traces npm run otel
```

## Files to highlight in the submission
- [server.js](server.js) — telemetry generation and API surface
- [public/index.html](public/index.html) — dashboard layout
- [public/app.js](public/app.js) — live updates and interaction
- [otel-config.yaml](otel-config.yaml) — collector configuration example
- [docs/architecture.md](docs/architecture.md) — architecture overview
- [casting.yaml](casting.yaml) — reproducible deployment artifact

## Submission narrative
SignalForge turns agent noise into an operational signal humans can trust. Instead of forcing engineers to hunt through fragmented logs, it provides one interface where latency, quality, spend, and escalation context can be interpreted in seconds.

##The Struggle 
Building the SignalForge Command Center was a deep exercise in engineering grit. Due to financial limitations, I do not currently own a computer; I architected, debugged, and deployed this entire Track 2 backend, OpenTelemetry OTLP pipeline, and custom ClickHouse monitoring queries on a mobile device via remote cloud environments.
