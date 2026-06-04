/* app.js — Student Early Warning System */

let caseHistory = [];
let caseCounter = 0;

/* ── Tab navigation ─────────────────────────────────────── */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const tab = item.dataset.tab;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.add('active');
  });
});

/* ── Form helpers ───────────────────────────────────────── */
function collectForm() {
  const fields = [
    'gender','age','scholarship','tuition','debtor','special_needs',
    's1_enrolled','s1_approved','s1_evaluated','s1_grade',
    's2_enrolled','s2_approved','s2_evaluated','s2_grade',
    'unemployment','gdp'
  ];
  const data = {};
  fields.forEach(f => {
    const el = document.getElementById(f);
    if (el) data[f] = parseFloat(el.value) || 0;
  });
  return data;
}

function resetForm() {
  const defaults = {
    gender:0, age:21, scholarship:0, tuition:1, debtor:0, special_needs:0,
    s1_enrolled:6, s1_approved:5, s1_evaluated:6, s1_grade:12.5,
    s2_enrolled:6, s2_approved:4, s2_evaluated:6, s2_grade:11.0,
    unemployment:11.5, gdp:1.2
  };
  Object.entries(defaults).forEach(([k,v]) => {
    const el = document.getElementById(k);
    if (el) el.value = v;
  });
}

/* ── Run prediction ─────────────────────────────────────── */
async function runPrediction() {
  const data = collectForm();
  document.getElementById('loading-overlay').style.display = 'flex';

  try {
    const res  = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    renderResults(result, data);
    addToHistory(result, data);

    // Switch to results tab
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector('[data-tab="results"]').classList.add('active');
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-results').classList.add('active');

    const badge = document.getElementById('result-badge');
    badge.style.display = 'inline';
    setTimeout(() => badge.style.display = 'none', 4000);

  } catch (err) {
    alert('Prediction failed: ' + err.message);
  } finally {
    document.getElementById('loading-overlay').style.display = 'none';
  }
}

/* ── Render results panel ───────────────────────────────── */
function renderResults(result, inputs) {
  const { probabilities: p, risk_level, risk_label, shap, recommendations } = result;
  caseCounter++;
  const caseId = 'S' + String(caseCounter).padStart(3, '0');

  // Icon map for recommendations
  const iconSvg = {
    'alert-triangle': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    'credit-card-off': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/><line x1="5" y1="20" x2="19" y2="4"/></svg>`,
    'receipt-2': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M4 2h16v20l-4-2-4 2-4-2-4 2V2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>`,
    'school': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    'users': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>`,
    'chart-line': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    'circle-check': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>`,
  };

  const maxShap = Math.max(...shap.map(s => Math.abs(s.value)));

  const shapRows = shap.map(s => {
    const pct   = maxShap > 0 ? Math.round((Math.abs(s.value) / maxShap) * 100) : 0;
    const dir   = s.direction > 0 ? '▲' : '▼';
    const cls   = s.direction > 0 ? 'shap-pos' : 'shap-neg';
    const col   = s.direction > 0 ? '#276749' : '#9b2c2c';
    return `
      <div class="shap-row">
        <span class="shap-dir" style="color:${col}">${dir}</span>
        <span class="shap-feat" title="${s.feature}">${s.feature}</span>
        <div class="shap-track"><div class="shap-bar ${cls}" style="width:${pct}%"></div></div>
        <span class="shap-num">${s.value >= 0 ? '+' : ''}${s.value.toFixed(4)}</span>
      </div>`;
  }).join('');

  const recHtml = recommendations.map(r => `
    <div class="rec-item ${r.severity}">
      <div class="rec-icon">${iconSvg[r.icon] || ''}</div>
      <div>
        <div class="rec-title">${r.title}</div>
        <div class="rec-body">${r.body}</div>
      </div>
    </div>`).join('');

  document.getElementById('results-area').innerHTML = `
    <div class="result-hero risk-${risk_level}">
      <div class="result-top">
        <div class="risk-circle">
          <span class="pct">${p.dropout}%</span>
          <span class="lbl">dropout</span>
        </div>
        <div>
          <div class="result-title">${risk_label}</div>
          <div class="result-meta">
            Case ${caseId} &nbsp;·&nbsp; XGBoost + SHAP TreeExplainer<br>
            Prediction based on ${Object.keys(inputs).length} input features &nbsp;·&nbsp; ${new Date().toLocaleString()}
          </div>
        </div>
      </div>
      <div class="prob-row">
        <div class="prob-cell">
          <div class="prob-label">Dropout risk</div>
          <div class="prob-pct dropout-color">${p.dropout}%</div>
          <div class="prob-bar"><div class="prob-fill dropout-fill" style="width:${p.dropout}%"></div></div>
        </div>
        <div class="prob-cell">
          <div class="prob-label">Still enrolled</div>
          <div class="prob-pct enrolled-color">${p.enrolled}%</div>
          <div class="prob-bar"><div class="prob-fill enrolled-fill" style="width:${p.enrolled}%"></div></div>
        </div>
        <div class="prob-cell">
          <div class="prob-label">Will graduate</div>
          <div class="prob-pct graduate-color">${p.graduate}%</div>
          <div class="prob-bar"><div class="prob-fill graduate-fill" style="width:${p.graduate}%"></div></div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
        SHAP feature contributions for this prediction
      </div>
      ${shapRows}
      <p class="shap-note">
        ▲ = increases graduate probability &nbsp;|&nbsp; ▼ = increases dropout probability<br>
        Values are additive SHAP contributions (Lundberg &amp; Lee, 2017). This prediction only — not causal.
      </p>
    </div>

    <div class="section-card">
      <div class="section-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
        Evidence-based institutional recommendations
      </div>
      ${recHtml}
    </div>

    <div class="ethical-banner">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="16" height="16" style="flex-shrink:0;margin-top:1px"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      <span>These results are <strong>predictive risk associations</strong>, not causal findings.
      All intervention decisions require professional human judgement.
      Model: XGBoost macro F1 = 0.812, Dropout recall = 91.2% on UCI dataset (Realinho et al., 2022).</span>
    </div>`;
}

/* ── Case history ───────────────────────────────────────── */
function addToHistory(result, inputs) {
  caseHistory.unshift({
    id:          'S' + String(caseCounter).padStart(3, '0'),
    risk_level:  result.risk_level,
    risk_label:  result.risk_label,
    dropout_pct: result.probabilities.dropout,
    age:         inputs.age,
    s1_approved: inputs.s1_approved,
    s2_approved: inputs.s2_approved,
    tuition:     inputs.tuition ? 'Yes' : 'No',
    scholarship: inputs.scholarship ? 'Yes' : 'No',
    time:        new Date().toLocaleTimeString(),
  });
  renderHistory();
  const el = document.getElementById('history-count');
  el.style.display = 'inline';
  el.textContent   = caseHistory.length;
}

function renderHistory() {
  if (caseHistory.length === 0) return;
  const rows = caseHistory.map(c => `
    <tr>
      <td><strong>${c.id}</strong></td>
      <td>${c.age}</td>
      <td>${c.s1_approved} / ${c.s2_approved}</td>
      <td>${c.tuition}</td>
      <td>${c.scholarship}</td>
      <td>${c.dropout_pct}%</td>
      <td><span class="risk-pill pill-${c.risk_level}">${c.risk_level === 'medium' ? 'Moderate' : c.risk_level}</span></td>
      <td style="color:#6c757d;font-size:12px">${c.time}</td>
    </tr>`).join('');

  document.getElementById('history-area').innerHTML = `
    <div style="background:#fff;border:1px solid #dee2e6;border-radius:12px;overflow:hidden">
      <table class="case-table">
        <thead>
          <tr>
            <th>Case</th><th>Age</th><th>Units S1/S2</th>
            <th>Fees OK</th><th>Scholarship</th><th>Dropout %</th><th>Risk</th><th>Time</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

/* ── Model info charts ──────────────────────────────────── */
function buildModelChart() {
  const data = [
    { label: 'Logistic Regression (baseline)', val: 0.694, pct: 69.4 },
    { label: 'LightGBM (tuned)',               val: 0.804, pct: 80.4 },
    { label: 'XGBoost (tuned)',                val: 0.812, pct: 81.2 },
  ];
  return data.map(d => `
    <div class="chart-bar-row">
      <span class="chart-bar-label" title="${d.label}">${d.label}</span>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width:${d.pct}%;background:${d.label.includes('XGBoost') ? '#1F3864' : '#2E75B6'}"></div>
      </div>
      <span class="chart-bar-num">${d.val.toFixed(3)}</span>
    </div>`).join('');
}

function buildSHAPChart() {
  const data = [
    { label: 'Units approved — Sem 2', val: 0.412 },
    { label: 'Units approved — Sem 1', val: 0.387 },
    { label: 'Tuition fees up to date', val: 0.298 },
    { label: 'Grade average — Sem 2',  val: 0.241 },
    { label: 'Scholarship holder',     val: 0.187 },
    { label: 'Grade average — Sem 1',  val: 0.174 },
    { label: 'Age at enrolment',       val: 0.143 },
    { label: 'Units enrolled — Sem 2', val: 0.121 },
    { label: 'Debtor status',          val: 0.118 },
    { label: 'Unemployment rate',      val: 0.089 },
  ];
  const max = data[0].val;
  return data.map(d => `
    <div class="chart-bar-row">
      <span class="chart-bar-label" title="${d.label}">${d.label}</span>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width:${Math.round(d.val/max*100)}%"></div>
      </div>
      <span class="chart-bar-num">${d.val.toFixed(3)}</span>
    </div>`).join('');
}

/* ── Helpers ────────────────────────────────────────────── */
function goToTab(tab) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navEl = document.querySelector('[data-tab="' + tab + '"]');
  if (navEl) navEl.classList.add('active');
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  const el = document.getElementById('tab-' + tab);
  if (el) el.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function loadHighRiskScenario() {
  const scenario = {
    gender: 1, age: 28, scholarship: 0, tuition: 0, debtor: 1, special_needs: 0,
    s1_enrolled: 6, s1_approved: 1, s1_evaluated: 6, s1_grade: 8.2,
    s2_enrolled: 6, s2_approved: 0, s2_evaluated: 6, s2_grade: 7.5,
    unemployment: 13.9, gdp: -0.9
  };
  Object.entries(scenario).forEach(([k, v]) => {
    const el = document.getElementById(k);
    if (el) el.value = v;
  });
}

/* ── Initialise charts ──────────────────────────────────── */
const _modelChart  = document.getElementById('model-compare-chart');
const _shapChart   = document.getElementById('shap-global-chart');
const _dashChart   = document.getElementById('shap-dash-chart');
if (_modelChart) _modelChart.innerHTML = buildModelChart();
if (_shapChart)  _shapChart.innerHTML  = buildSHAPChart();
if (_dashChart)  _dashChart.innerHTML  = buildSHAPChart();
