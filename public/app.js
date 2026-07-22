const successRate = document.getElementById('successRate');
const p95Latency = document.getElementById('p95Latency');
const signalConfidence = document.getElementById('signalConfidence');
const tokenCost = document.getElementById('tokenCost');
const timeline = document.getElementById('timeline');
const alerts = document.getElementById('alerts');
const scenarioLabel = document.getElementById('scenarioLabel');
const sloStatus = document.getElementById('sloStatus');
const breakdown = document.getElementById('breakdown');

async function loadSummary() {
  const response = await fetch('/api/telemetry/summary');
  const data = await response.json();
  successRate.textContent = `${data.successRate}%`;
  p95Latency.textContent = `${data.p95Latency} ms`;
  signalConfidence.textContent = `${data.signalConfidence}/100`;
  tokenCost.textContent = `$${data.tokenCost}`;
  scenarioLabel.textContent = `Current scenario: ${data.activeScenario.name}`;
  sloStatus.textContent = data.sloStatus;
  sloStatus.className = `status-pill ${data.sloStatus.toLowerCase()}`;

  breakdown.innerHTML = '';
  data.serviceBreakdown.forEach((item) => {
    const row = document.createElement('li');
    row.className = 'breakdown-item';
    row.innerHTML = `
      <div class="breakdown-meta">
        <strong>${item.service}</strong>
        <span>${item.count} events</span>
      </div>
      <div class="bar"><span style="width:${item.share}%"></span></div>
    `;
    breakdown.appendChild(row);
  });

  timeline.innerHTML = '';
  data.recentEvents.forEach((event) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <span class="badge ${event.status}">${event.status}</span>
      <strong>${event.service}</strong> • ${event.step}<br />
      <span class="small">${event.message}</span>
    `;
    timeline.appendChild(item);
  });
}

async function loadAlerts() {
  const response = await fetch('/api/alerts');
  const data = await response.json();
  alerts.innerHTML = '';
  data.forEach((alert) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <span class="badge ${alert.severity === 'critical' ? 'error' : 'degraded'}">${alert.severity}</span>
      <strong>${alert.title}</strong><br />
      <span class="small">${alert.details}</span>
    `;
    alerts.appendChild(item);
  });
}

async function runDrill() {
  await fetch('/api/telemetry/incident', { method: 'POST' });
  await loadSummary();
  await loadAlerts();
}

window.addEventListener('load', async () => {
  await loadSummary();
  await loadAlerts();
  setInterval(async () => {
    await loadSummary();
    await loadAlerts();
  }, 5000);
});

document.getElementById('simulateBtn').addEventListener('click', runDrill);
document.getElementById('refreshBtn').addEventListener('click', async () => {
  await loadSummary();
  await loadAlerts();
});
