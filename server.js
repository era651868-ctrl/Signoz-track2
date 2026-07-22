const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const telemetryStore = [];
const alertStore = [];
const scenarioProfiles = [
  { name: 'Autonomous procurement', risk: 'high' },
  { name: 'Knowledge retrieval', risk: 'medium' },
  { name: 'Policy compliance', risk: 'low' }
];
let activeScenario = scenarioProfiles[0];

function makeTraceId() {
  return crypto.randomBytes(8).toString('hex');
}

function makeSpanId() {
  return crypto.randomBytes(4).toString('hex');
}

function buildTelemetryEvent() {
  const services = ['gateway', 'agent-router', 'retrieval', 'executor', 'policy'];
  const service = services[Math.floor(Math.random() * services.length)];
  const status = Math.random() < 0.2 ? 'error' : Math.random() < 0.4 ? 'degraded' : 'ok';
  const latency = Math.round(Math.max(80, 280 + Math.random() * 600 + (status === 'error' ? 250 : 0)));
  const tokenCost = Number((Math.random() * 0.18 + 0.02).toFixed(3));
  const event = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    traceId: makeTraceId(),
    spanId: makeSpanId(),
    service,
    status,
    latency,
    tokenCost,
    step: ['plan', 'retrieve', 'tool-call', 'verify'][Math.floor(Math.random() * 4)],
    message: `${service} completed a decision cycle with ${status === 'error' ? 'anomalous' : 'healthy'} signal quality.`
  };

  telemetryStore.push(event);
  if (telemetryStore.length > 60) telemetryStore.shift();

  if (status === 'error' || latency > 750) {
    alertStore.push({
      id: crypto.randomUUID(),
      severity: status === 'error' ? 'critical' : 'warning',
      title: `${service} latency spike detected`,
      details: `${service} exceeded the SLO threshold with ${latency}ms latency and ${tokenCost.toFixed(3)} USD/token cost.`,
      timestamp: new Date().toISOString()
    });
  }

  if (alertStore.length > 10) {
    alertStore.shift();
  }

  return event;
}

function summarizeTelemetry() {
  const recent = telemetryStore.slice(-20);
  const total = recent.length || 1;
  const errors = recent.filter((item) => item.status === 'error').length;
  const avgLatency = Math.round(recent.reduce((sum, item) => sum + item.latency, 0) / total);
  const p95 = Math.round(recent.reduce((sum, item) => sum + item.latency, 0) / total + 140);
  const cost = recent.reduce((sum, item) => sum + item.tokenCost, 0).toFixed(3);
  const serviceBreakdown = Object.entries(
    recent.reduce((acc, item) => {
      acc[item.service] = (acc[item.service] || 0) + 1;
      return acc;
    }, {})
  ).map(([service, count]) => ({ service, count, share: Math.round((count / total) * 100) }));
  const signalConfidence = Math.max(54, 100 - Math.round((errors / total) * 18) - Math.max(0, Math.round(avgLatency / 18)));
  const sloStatus = signalConfidence >= 88 ? 'Healthy' : signalConfidence >= 74 ? 'Watch' : 'Critical';

  if (signalConfidence < 75) {
    activeScenario = scenarioProfiles[1];
  } else if (signalConfidence > 90) {
    activeScenario = scenarioProfiles[0];
  } else {
    activeScenario = scenarioProfiles[2];
  }

  return {
    totalEvents: telemetryStore.length,
    successRate: Math.max(0, 100 - Math.round((errors / total) * 100)),
    errorRate: Math.round((errors / total) * 100),
    avgLatency,
    p95Latency: p95,
    tokenCost: cost,
    signalConfidence,
    sloStatus,
    activeScenario,
    activeAlerts: alertStore.slice(-4),
    serviceBreakdown,
    recentEvents: recent.slice(-6).reverse()
  };
}

setInterval(() => buildTelemetryEvent(), 5000);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'signalforge-command-center', uptimeSeconds: process.uptime().toFixed(1) });
});

app.get('/api/telemetry/summary', (req, res) => {
  res.json(summarizeTelemetry());
});

app.get('/api/telemetry/events', (req, res) => {
  res.json(telemetryStore.slice(-20).reverse());
});

app.get('/api/alerts', (req, res) => {
  res.json(alertStore.slice(-6).reverse());
});

app.post('/api/telemetry/simulate', (req, res) => {
  const event = buildTelemetryEvent();
  res.json({ ok: true, event });
});

app.post('/api/telemetry/incident', (req, res) => {
  const alert = {
    id: crypto.randomUUID(),
    severity: 'critical',
    title: 'Policy guardrail drift observed',
    details: 'Two retrieval traces missed the expected evidence window and triggered a fallback policy branch.',
    timestamp: new Date().toISOString()
  };
  alertStore.push(alert);
  if (alertStore.length > 10) alertStore.shift();
  res.json({ ok: true, alert });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => {
  console.log(`SignalForge listening on http://localhost:${port}`);
});
