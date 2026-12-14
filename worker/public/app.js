const STORAGE_KEY = 'psdigilabs_showcase_v1';

const ROLES = [
  'Super Admin',
  'Gate 1 Security',
  'Gate 2 Safety Officer',
  'Host / Dept Manager',
];

const SENTIMENTS = [
  { rating: 5, label: 'Loved It', emoji: '😍' },
  { rating: 4, label: 'Good', emoji: '🙂' },
  { rating: 3, label: 'Okay', emoji: '😐' },
  { rating: 2, label: 'Needs Work', emoji: '😕' },
  { rating: 1, label: 'Poor', emoji: '😞' },
];

const CATEGORIES = [
  { id: 'Food Quality', icon: '🍲' },
  { id: 'Hygiene', icon: '🧼' },
  { id: 'Menu Variety', icon: '📋' },
  { id: 'Service Speed', icon: '⚡' },
  { id: 'Seating/Equip', icon: '🪑' },
  { id: 'Suggestion', icon: '💡' },
];

const WORKFLOW_STATUSES = ['New', 'Acknowledged', 'In Progress', 'Resolved'];

const ui = {
  embed: new URLSearchParams(window.location.search).get('embed') === '1',
  tab: 'overview',
  visitorSubTab: 'dashboard',
  canteenSubTab: 'kiosk',
  backendMode: 'local-demo',
  copiedPitch: false,

  // Project 1 state
  role: 'Super Admin',
  gateFilter: 'All',
  generatedPass: null,
  visitorForm: {
    fullName: '',
    phone: '',
    company: '',
    visitorType: 'Visitor',
    hostName: 'Vikram Nair (Plant Ops)',
    purpose: '',
    gate: 'Gate 1',
    safetyCleared: true,
    ppeVerified: true,
    photoData: '',
    livenessScore: 0,
  },
  simGate: 'Gate 2',
  simFeedback: '',
  newCard: {
    fullName: '',
    contractorFirm: '',
    department: 'Engineering',
    assignedGate: 'Both',
  },
  guardGate: 'Gate 1',
  guardScanText: '',
  guardToast: '',

  // Project 2 state
  kioskCanteen: 'Canteen A',
  kioskAuthMethod: 'RFID Tap',
  kioskEmpId: 'CTR-2041',
  kioskEmpName: 'Arjun Patel',
  kioskRating: 5,
  kioskCategory: 'Food Quality',
  kioskComment: '',
  kioskSignature: '',
  kioskPhoto: '',
  kioskSubmitted: null,
  kioskCountdown: 0,
  canteenFilter: 'All',
  statusFilter: 'All',
  selectedTicketId: '',
  noteDraft: '',

  // Camera runtime
  camTarget: null, // 'visitor' | 'kiosk'
  camActive: false,
  camError: '',
  livenessStep: 0,
};

let appState = {
  visitors: [],
  cardEmployees: [],
  gateEvents: [],
  canteenFeedback: [],
};

let activeStream = null;
let countdownTimer = null;

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function qrSvg(value, size = 90) {
  const grid = 21;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const isFinder = (r, c) => {
    const tl = r < 7 && c < 7;
    const tr = r < 7 && c >= grid - 7;
    const bl = r >= grid - 7 && c < 7;
    if (!tl && !tr && !bl) return null;
    const lr = r >= grid - 7 ? r - (grid - 7) : r;
    const lc = c >= grid - 7 ? c - (grid - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };
  let rects = '';
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const f = isFinder(r, c);
      let dark = false;
      if (f !== null) dark = f;
      else {
        const seed = (hash ^ (r * 31 + c * 17)) >>> 0;
        dark = seed % 3 === 0 || (r + c + (seed % 5)) % 4 === 0;
      }
      if (dark) {
        rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0f172a"/>`;
      }
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${grid} ${grid}" style="background:#fff;padding:6px;border-radius:8px;border:1px solid #cbd5e1">${rects}</svg>`;
}

function simulatedSnapshot(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 320, 240);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 240);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  for (let x = 20; x < 320; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 240);
    ctx.stroke();
  }
  for (let y = 20; y < 240; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(320, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(160, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(160, 190, 58, Math.PI, 0);
  ctx.fill();

  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(86, 36, 148, 152);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(label, 14, 22);
  ctx.fillStyle = '#4ade80';
  ctx.fillText('VERIFIED CAPTURE • ' + new Date().toLocaleTimeString(), 14, 224);
  return canvas.toDataURL('image/png');
}

function stopCamera() {
  if (activeStream) {
    activeStream.getTracks().forEach((t) => t.stop());
    activeStream = null;
  }
  ui.camActive = false;
  ui.livenessStep = 0;
}

async function startCamera(target) {
  stopCamera();
  ui.camTarget = target;
  ui.camError = '';
  if (!navigator.mediaDevices?.getUserMedia) {
    ui.camError = 'Browser camera unavailable. Use Simulated Capture below.';
    render();
    return;
  }
  try {
    activeStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 480, height: 360 },
    });
    ui.camActive = true;
    if (target === 'visitor') {
      ui.livenessStep = 1;
      setTimeout(() => {
        if (ui.camActive && ui.camTarget === 'visitor') {
          ui.livenessStep = 2;
          render();
        }
      }, 650);
      setTimeout(() => {
        if (ui.camActive && ui.camTarget === 'visitor') {
          ui.livenessStep = 3;
          render();
        }
      }, 1300);
    }
    render();
    const vid = document.getElementById('live-cam-video');
    if (vid && activeStream) vid.srcObject = activeStream;
  } catch {
    ui.camError = 'Camera permission denied or no webcam found. Use Simulated Capture.';
    render();
  }
}

function exportCsv(filename, headers, rows) {
  const escCell = (v) => {
    const s = String(v ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  const csv = [
    headers.map(escCell).join(','),
    ...rows.map((r) => r.map(escCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch {
    // Ignore
  }
  if (ui.backendMode === 'edge-d1') {
    try {
      await fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appState),
      });
    } catch {
      // Ignore transient network failures
    }
  }
}

async function hydrate() {
  try {
    const res = await fetch('/api/state', { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      if (data.mode === 'edge-d1' && data.state) {
        appState = data.state;
        ui.backendMode = 'edge-d1';
        if (!ui.selectedTicketId && appState.canteenFeedback[0]) {
          ui.selectedTicketId = appState.canteenFeedback[0].id;
          ui.noteDraft = appState.canteenFeedback[0].resolutionNote || '';
        }
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        } catch {}
        render();
        return;
      }
    }
  } catch {}

  try {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      appState = JSON.parse(local);
    }
  } catch {}
  render();
}

function getVisitorMetrics() {
  const insideVisitors = appState.visitors.filter((v) => v.status === 'Checked In');
  const g1Vis = insideVisitors.filter((v) => v.gate === 'Gate 1').length;
  const g2Vis = insideVisitors.filter((v) => v.gate === 'Gate 2').length;
  const insideCards = appState.cardEmployees.filter((e) => e.insidePremises);
  const g1Cards = insideCards.filter((e) => e.lastGate === 'Gate 1').length;
  const g2Cards = insideCards.filter((e) => e.lastGate === 'Gate 2').length;
  const pending = appState.visitors.filter((v) => v.status === 'Pending Approval').length;
  const safetyOk = insideVisitors.filter((v) => v.safetyCleared).length;
  return {
    totalInside: insideVisitors.length + insideCards.length,
    insideVisitorsCount: insideVisitors.length,
    insideCardsCount: insideCards.length,
    gate1Count: g1Vis + g1Cards,
    gate2Count: g2Vis + g2Cards,
    pendingCount: pending,
    compliancePct: insideVisitors.length
      ? Math.round((safetyOk / insideVisitors.length) * 100)
      : 100,
  };
}

function getCanteenMetrics() {
  const all = appState.canteenFeedback;
  const avg = (list) =>
    list.length
      ? (list.reduce((sum, x) => sum + Number(x.rating), 0) / list.length).toFixed(1)
      : '—';
  const aList = all.filter((f) => f.canteen === 'Canteen A');
  const bList = all.filter((f) => f.canteen === 'Canteen B');
  const resolved = all.filter((f) => f.status === 'Resolved').length;
  const urgentOpen = all.filter((f) => f.rating <= 2 && f.status !== 'Resolved');
  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    count: all.filter((f) => f.category === c.id).length,
  }));
  return {
    total: all.length,
    avgAll: avg(all),
    avgA: avg(aList),
    avgB: avg(bList),
    openCount: all.length - resolved,
    resolutionRate: all.length ? Math.round((resolved / all.length) * 100) : 100,
    urgentOpen,
    byCategory,
  };
}

function renderCameraBox(target, label, mode, currentVal) {
  const isThisCam = ui.camTarget === target && ui.camActive;
  const livenessMsg =
    ui.livenessStep === 0
      ? 'Ready for liveness check'
      : ui.livenessStep === 1
      ? 'Step 1/3: Detecting face geometry...'
      : ui.livenessStep === 2
      ? 'Step 2/3: Checking blink & depth...'
      : 'Step 3/3: Liveness Verified (98%)';

  return `
    <div class="camera-box">
      <div class="camera-box-header">
        <span class="camera-title">📷 ${esc(label)}</span>
        ${
          mode === 'liveness'
            ? `<span class="pill ${
                ui.livenessStep === 3 || currentVal ? 'pill-green' : 'pill-blue'
              }">${currentVal ? 'Liveness Verified' : esc(livenessMsg)}</span>`
            : ''
        }
      </div>
      ${
        currentVal
          ? `<div>
              <img src="${esc(currentVal)}" alt="Captured" class="camera-captured-img" />
              <div class="camera-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-action="cam-retake" data-target="${target}">Retake</button>
              </div>
            </div>`
          : isThisCam
          ? `<div>
              <div class="video-frame">
                <video id="live-cam-video" autoplay playsinline muted class="camera-video"></video>
                ${mode === 'liveness' ? '<div class="face-reticle"></div>' : ''}
              </div>
              <div class="camera-actions">
                <button type="button" class="btn btn-primary btn-sm" data-action="cam-snap" data-target="${target}" ${
                  mode === 'liveness' && ui.livenessStep < 3 ? 'disabled' : ''
                }>
                  ${
                    mode === 'liveness' && ui.livenessStep < 3
                      ? 'Verifying Liveness...'
                      : 'Capture Photo'
                  }
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-action="cam-stop">Cancel</button>
              </div>
            </div>`
          : `<div>
              <div class="camera-actions">
                <button type="button" class="btn btn-primary btn-sm" data-action="cam-start" data-target="${target}">Start Live Webcam</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="cam-sim" data-target="${target}">Simulated Capture (No Cam)</button>
              </div>
              ${
                ui.camTarget === target && ui.camError
                  ? `<p class="hint-text">${esc(ui.camError)}</p>`
                  : ''
              }
            </div>`
      }
    </div>
  `;
}

function renderOverview() {
  const vm = getVisitorMetrics();
  const cm = getCanteenMetrics();
  return `
    <div class="stack-lg">
      <section class="hero-banner">
        <div>
          <div class="hero-badges">
            <span class="pill pill-blue">🌐 www.psdigilabs.in</span>
            <span class="pill pill-green">☁️ ${
              ui.backendMode === 'edge-d1'
                ? 'Cloudflare Workers + D1 Edge DB Live'
                : 'Cloudflare Ready (Local Demo Sync)'
            }</span>
          </div>
          <h1>Enterprise Gate Security &amp; Canteen Kiosk Solutions</h1>
          <p class="hero-subtitle">
            Live interactive portfolio prototype built by <strong>PS DigiLabs</strong> for
            <strong>04 O'Clock Technologies</strong>—showcasing end-to-end web admin panels,
            mobile guard &amp; manager workflows, touchscreen kiosk mode, biometric face liveness,
            and live Cloudflare D1 edge persistence.
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-action="nav-tab" data-tab="visitor">
              Launch Project 1: Visitor &amp; Manpower →
            </button>
            <button type="button" class="btn btn-secondary" data-action="nav-tab" data-tab="canteen">
              Launch Project 2: Canteen Kiosk →
            </button>
            <button type="button" class="btn btn-ghost" data-action="copy-pitch">
              ${ui.copiedPitch ? '✓ Copied Outreach Pitch!' : 'Copy LinkedIn / WhatsApp Pitch'}
            </button>
          </div>
        </div>
        <div class="hero-metrics">
          <div class="mini-stat">
            <span class="mini-stat-label">On-Premises Visitors</span>
            <strong class="mini-stat-value">${vm.insideVisitorsCount}</strong>
            <span class="mini-stat-sub">Across Gate 1 &amp; Gate 2</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">Card Staff Inside</span>
            <strong class="mini-stat-value">${vm.insideCardsCount}</strong>
            <span class="mini-stat-sub">RFID / NFC Verified</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">Canteen Tickets Open</span>
            <strong class="mini-stat-value">${cm.openCount}</strong>
            <span class="mini-stat-sub">Canteen A &amp; Canteen B</span>
          </div>
          <div class="mini-stat">
            <span class="mini-stat-label">Hosting Cost</span>
            <strong class="mini-stat-value">$0 / mo</strong>
            <span class="mini-stat-sub">Cloudflare Free Tier</span>
          </div>
        </div>
      </section>

      <section class="grid-2">
        <article class="card project-card">
          <div class="card-header-row">
            <span class="pill pill-indigo">Project 01</span>
            <span class="muted-sm">Corporate / Industrial Premises • 2 Gates</span>
          </div>
          <h2>Visitor &amp; Contractor Manpower Management</h2>
          <p class="muted">
            Centralized gate operations with real-time entry/exit tracking across Gate 1 &amp; Gate 2,
            face liveness verification, safety/PPE clearance, and card employee RFID management.
          </p>
          <ul class="feature-list">
            <li>Visitor &amp; Contractor registration + instant QR Gate Pass</li>
            <li>Live webcam photo capture &amp; 3-step Face Liveness verification</li>
            <li>Card Employee directory &amp; RFID/NFC hardware tap simulator</li>
            <li>Role-based access switcher (Super Admin, Gate Guards, Host)</li>
            <li>Android/iOS Mobile Guard App simulator + CSV export</li>
          </ul>
          <button type="button" class="btn btn-primary" data-action="nav-tab" data-tab="visitor">
            Open Visitor &amp; Manpower Demo →
          </button>
        </article>

        <article class="card project-card">
          <div class="card-header-row">
            <span class="pill pill-teal">Project 02</span>
            <span class="muted-sm">2 Corporate Canteens • Touchscreen Kiosk</span>
          </div>
          <h2>Corporate Canteen Kiosk Management</h2>
          <p class="muted">
            Touchscreen-first employee feedback &amp; suggestion kiosk for Canteen A &amp; Canteen B
            with badge authentication, digital signatures, and end-to-end SLA ticket resolution.
          </p>
          <ul class="feature-list">
            <li>Fullscreen Touchscreen Kiosk UI with 5s auto-reset cycle</li>
            <li>QR Badge, RFID Tap, Employee ID, or Anonymous identification</li>
            <li>Picture/Icon sentiment rating &amp; category cards + optional photo</li>
            <li>HTML5 Canvas Digital Signature pad &amp; resolution workflow</li>
            <li>Canteen Manager Android/iOS Mobile App preview + Analytics</li>
          </ul>
          <button type="button" class="btn btn-primary" data-action="nav-tab" data-tab="canteen">
            Open Canteen Kiosk Demo →
          </button>
        </article>
      </section>

      <section class="card">
        <div class="card-header-row">
          <div>
            <h2>Cloudflare Free-Tier Architecture &amp; Production Path</h2>
            <p class="muted-sm">How PS DigiLabs hosts this live on Cloudflare ($0/month) and scales to native apps + gate hardware.</p>
          </div>
        </div>
        <div class="grid-4">
          <div class="arch-tile">
            <h3>☁️ Cloudflare Workers</h3>
            <p>Serves the web admin dashboards, kiosk UI, and edge API endpoints globally with 100k free requests/day.</p>
          </div>
          <div class="arch-tile">
            <h3>🗄️ Cloudflare D1 SQLite</h3>
            <p>Live serverless SQL database persisting visitors, RFID events, and canteen tickets across devices.</p>
          </div>
          <div class="arch-tile">
            <h3>📦 Cloudflare R2 Ready</h3>
            <p>10 GB/month free object storage for high-volume visitor snapshots, PPE audit photos, and signed receipts.</p>
          </div>
          <div class="arch-tile">
            <h3>📱 Native Mobile &amp; Hardware</h3>
            <p>Flutter/React Native Android &amp; iOS apps + local WebSocket/Serial gateway for turnstiles, RFID readers, and kiosk lockdown.</p>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderVisitorProject() {
  const m = getVisitorMetrics();
  const canCheckInOut =
    ui.role === 'Super Admin' ||
    ui.role === 'Gate 1 Security' ||
    ui.role === 'Gate 2 Safety Officer';
  const canManageCards = ui.role === 'Super Admin' || ui.role === 'Gate 2 Safety Officer';
  const canApproveHost = ui.role === 'Super Admin' || ui.role === 'Host / Dept Manager';

  const filteredVisitors = appState.visitors.filter(
    (v) => ui.gateFilter === 'All' || v.gate === ui.gateFilter
  );

  let bodyHtml = '';

  if (ui.visitorSubTab === 'dashboard') {
    bodyHtml = `
      <div class="grid-main-side">
        <section class="card">
          <div class="card-header-row">
            <div>
              <h2>Two-Gate Visitor &amp; Contractor Registry</h2>
              <p class="muted-sm">Live status across Gate 1 &amp; Gate 2 • Active Role: <strong>${esc(ui.role)}</strong></p>
            </div>
            <div class="toolbar-inline">
              <select class="select-sm" data-bind="gateFilter">
                <option value="All" ${ui.gateFilter === 'All' ? 'selected' : ''}>All Gates</option>
                <option value="Gate 1" ${ui.gateFilter === 'Gate 1' ? 'selected' : ''}>Gate 1 Only</option>
                <option value="Gate 2" ${ui.gateFilter === 'Gate 2' ? 'selected' : ''}>Gate 2 Only</option>
              </select>
              <button type="button" class="btn btn-secondary btn-sm" data-action="export-visitors">
                ⬇ Export CSV
              </button>
            </div>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Pass / Person</th>
                  <th>Type &amp; Company</th>
                  <th>Gate &amp; Safety</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${filteredVisitors
                  .map((v) => {
                    const initials = v.fullName
                      .split(' ')
                      .map((n) => n[0] || '')
                      .slice(0, 2)
                      .join('')
                      .toUpperCase();
                    const pillCls =
                      v.status === 'Checked In'
                        ? 'pill-green'
                        : v.status === 'Pending Approval'
                        ? 'pill-amber'
                        : 'pill-slate';
                    return `
                      <tr>
                        <td>
                          <div class="person-cell">
                            ${
                              v.photoData
                                ? `<img src="${esc(v.photoData)}" alt="${esc(v.fullName)}" class="avatar-thumb" />`
                                : `<div class="avatar-initials">${esc(initials)}</div>`
                            }
                            <div>
                              <strong>${esc(v.fullName)}</strong>
                              <div class="mono-xs">${esc(v.passCode)}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div><span class="pill pill-slate">${esc(v.visitorType)}</span> ${esc(v.company)}</div>
                          <div class="muted-sm">Host: ${esc(v.hostName)}</div>
                        </td>
                        <td>
                          <div><strong>${esc(v.gate)}</strong> • Liveness ${Number(v.livenessScore)}%</div>
                          <div class="muted-sm">${v.safetyCleared ? 'Safety OK' : 'Pending Safety'} • ${v.ppeVerified ? 'PPE Verified' : 'No PPE Req.'}</div>
                        </td>
                        <td><span class="pill ${pillCls}">${esc(v.status)}</span></td>
                        <td>
                          <div class="toolbar-inline">
                            ${
                              v.status === 'Pending Approval' && canApproveHost
                                ? `<button type="button" class="btn btn-primary btn-xs" data-action="vis-status" data-id="${esc(v.id)}" data-status="Checked In">Approve Entry</button>`
                                : ''
                            }
                            ${
                              v.status === 'Checked In' && canCheckInOut
                                ? `<button type="button" class="btn btn-secondary btn-xs" data-action="vis-status" data-id="${esc(v.id)}" data-status="Checked Out">Check Out</button>`
                                : ''
                            }
                            ${
                              v.status === 'Checked Out'
                                ? '<span class="muted-sm">Completed</span>'
                                : ''
                            }
                            ${
                              v.status === 'Pending Approval' && !canApproveHost
                                ? '<span class="muted-sm">Host approval req.</span>'
                                : ''
                            }
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="stack-md">
          <section class="card">
            <h3>Real-Time Gate Telemetry</h3>
            <p class="muted-sm">Live event stream from Face Liveness, QR &amp; RFID readers</p>
            <div class="feed-list">
              ${appState.gateEvents
                .slice(0, 7)
                .map(
                  (evt) => `
                <div class="feed-item">
                  <span class="feed-dot ${evt.direction === 'ENTRY' ? 'green' : 'slate'}"></span>
                  <div class="feed-body">
                    <div class="feed-top">
                      <strong>${esc(evt.subjectName)}</strong>
                      <span class="mono-xs">${esc(evt.gate)}</span>
                    </div>
                    <div class="muted-sm">${esc(evt.direction)} • ${esc(evt.method)} (${esc(evt.subjectType)})</div>
                    <div class="muted-xs">${new Date(evt.timestamp).toLocaleTimeString()} • ${esc(evt.operatorRole)}</div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </section>

          <section class="card">
            <h3>Gate Traffic Split</h3>
            <div class="bar-stack">
              <div class="bar-row">
                <span>Gate 1 (Corporate)</span>
                <div class="bar-track"><div class="bar-fill indigo" style="width:${Math.min(100, Math.round((m.gate1Count / Math.max(1, m.totalInside)) * 100))}%"></div></div>
                <strong>${m.gate1Count}</strong>
              </div>
              <div class="bar-row">
                <span>Gate 2 (Industrial)</span>
                <div class="bar-track"><div class="bar-fill teal" style="width:${Math.min(100, Math.round((m.gate2Count / Math.max(1, m.totalInside)) * 100))}%"></div></div>
                <strong>${m.gate2Count}</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>
    `;
  } else if (ui.visitorSubTab === 'checkin') {
    const vf = ui.visitorForm;
    const pass = ui.generatedPass;
    bodyHtml = `
      <div class="grid-2">
        <section class="card">
          <h2>Visitor &amp; Contractor Check-In</h2>
          <p class="muted-sm">Captures photo, runs 3-step liveness check, verifies safety clearance, and issues a digital QR gate pass.</p>
          <form id="visitor-checkin-form" class="form-stack">
            <div class="grid-2">
              <label class="field"><span>Full Name *</span>
                <input required data-vform="fullName" value="${esc(vf.fullName)}" placeholder="e.g. Amit Kulkarni" />
              </label>
              <label class="field"><span>Mobile Phone</span>
                <input data-vform="phone" value="${esc(vf.phone)}" placeholder="+91 98..." />
              </label>
            </div>
            <div class="grid-2">
              <label class="field"><span>Company / Contractor Firm *</span>
                <input required data-vform="company" value="${esc(vf.company)}" placeholder="e.g. Larsen & Toubro Subcon" />
              </label>
              <label class="field"><span>Category</span>
                <select data-vform="visitorType">
                  <option value="Visitor" ${vf.visitorType === 'Visitor' ? 'selected' : ''}>Corporate Visitor</option>
                  <option value="Contractor" ${vf.visitorType === 'Contractor' ? 'selected' : ''}>Contractor Manpower</option>
                  <option value="Vendor" ${vf.visitorType === 'Vendor' ? 'selected' : ''}>Delivery / Vendor</option>
                </select>
              </label>
            </div>
            <div class="grid-2">
              <label class="field"><span>Entry Gate</span>
                <select data-vform="gate">
                  <option value="Gate 1" ${vf.gate === 'Gate 1' ? 'selected' : ''}>Gate 1 — Main Corporate</option>
                  <option value="Gate 2" ${vf.gate === 'Gate 2' ? 'selected' : ''}>Gate 2 — Industrial Bay</option>
                </select>
              </label>
              <label class="field"><span>Host / Approving Manager</span>
                <input data-vform="hostName" value="${esc(vf.hostName)}" />
              </label>
            </div>
            <label class="field"><span>Visit Purpose / Work Permit Ref</span>
              <input data-vform="purpose" value="${esc(vf.purpose)}" placeholder="e.g. Electrical Panel Inspection" />
            </label>
            <div class="checkbox-row">
              <label class="check-item">
                <input type="checkbox" data-vcheck="safetyCleared" ${vf.safetyCleared ? 'checked' : ''} />
                <span>Safety Briefing &amp; Clearance Signed</span>
              </label>
              <label class="check-item">
                <input type="checkbox" data-vcheck="ppeVerified" ${vf.ppeVerified ? 'checked' : ''} />
                <span>PPE Kit (Helmet / Vest / Shoes) Verified</span>
              </label>
            </div>
            ${renderCameraBox('visitor', 'Visitor Photo & Face Liveness Detection', 'liveness', vf.photoData)}
            <button type="submit" class="btn btn-primary" ${canCheckInOut ? '' : 'disabled'}>
              ${canCheckInOut ? '✓ Verify & Issue Digital Gate Pass' : 'Switch Role to Security/Admin to Issue Pass'}
            </button>
          </form>
        </section>

        <section class="card">
          <h2>Instant Digital Gate Pass</h2>
          <p class="muted-sm">Generated immediately upon check-in for turnstile QR scanning or guard inspection.</p>
          ${
            pass
              ? `<div class="gate-pass-card">
                  <div class="gate-pass-header">
                    <div>
                      <span class="pill pill-green">${esc(pass.status)}</span>
                      <h3>${esc(pass.fullName)}</h3>
                      <p class="muted-sm">${esc(pass.visitorType)} • ${esc(pass.company)}</p>
                    </div>
                    ${qrSvg(pass.passCode, 92)}
                  </div>
                  <div class="gate-pass-grid">
                    <div><span class="muted-xs">PASS CODE</span><strong class="mono">${esc(pass.passCode)}</strong></div>
                    <div><span class="muted-xs">ENTRY GATE</span><strong>${esc(pass.gate)}</strong></div>
                    <div><span class="muted-xs">LIVENESS</span><strong>${Number(pass.livenessScore)}% Verified</strong></div>
                    <div><span class="muted-xs">HOST</span><strong>${esc(pass.hostName)}</strong></div>
                  </div>
                  ${pass.photoData ? `<img src="${esc(pass.photoData)}" alt="${esc(pass.fullName)}" class="pass-photo" />` : ''}
                </div>`
              : `<div class="empty-panel"><div style="font-size:2.4rem">🪪</div><p>Submit the check-in form on the left to preview a live Digital Gate Pass.</p></div>`
          }
        </section>
      </div>
    `;
  } else if (ui.visitorSubTab === 'cards') {
    bodyHtml = `
      <div class="grid-main-side">
        <section class="card">
          <div class="card-header-row">
            <div>
              <h2>Card Employee &amp; Contractor Directory</h2>
              <p class="muted-sm">Manage RFID/NFC smart cards, gate permissions, and simulate live turnstile taps.</p>
            </div>
            <div class="toolbar-inline">
              <span class="muted-sm">Test Tap Gate:</span>
              <select class="select-sm" data-bind="simGate">
                <option value="Gate 1" ${ui.simGate === 'Gate 1' ? 'selected' : ''}>Gate 1</option>
                <option value="Gate 2" ${ui.simGate === 'Gate 2' ? 'selected' : ''}>Gate 2</option>
              </select>
            </div>
          </div>
          ${
            ui.simFeedback
              ? `<div class="alert-banner ${
                  ui.simFeedback.includes('DENIED') || ui.simFeedback.includes('RESTRICTED')
                    ? 'alert-warn'
                    : 'alert-ok'
                }">📡 ${esc(ui.simFeedback)}</div>`
              : ''
          }
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Employee / Code</th>
                  <th>RFID Card UID</th>
                  <th>Firm &amp; Gate Rule</th>
                  <th>Status</th>
                  <th>Hardware Sim &amp; Admin</th>
                </tr>
              </thead>
              <tbody>
                ${appState.cardEmployees
                  .map(
                    (emp) => `
                  <tr>
                    <td>
                      <strong>${esc(emp.fullName)}</strong>
                      <div class="mono-xs">${esc(emp.employeeCode)}</div>
                    </td>
                    <td class="mono-xs">${esc(emp.cardUid)}</td>
                    <td>
                      <div>${esc(emp.contractorFirm)}</div>
                      <div class="muted-sm">${esc(emp.department)} • Allowed: <strong>${esc(emp.assignedGate)}</strong></div>
                    </td>
                    <td>
                      <span class="pill ${emp.cardStatus === 'Active' ? 'pill-green' : 'pill-red'}">${esc(emp.cardStatus)}</span>
                      ${emp.insidePremises ? '<span class="pill pill-blue">Inside</span>' : ''}
                    </td>
                    <td>
                      <div class="toolbar-inline">
                        <button type="button" class="btn btn-primary btn-xs" data-action="rfid-tap" data-id="${esc(emp.id)}">📡 Tap ${esc(ui.simGate)}</button>
                        ${
                          canManageCards
                            ? `<button type="button" class="btn btn-secondary btn-xs" data-action="toggle-card" data-id="${esc(emp.id)}">${emp.cardStatus === 'Active' ? 'Suspend' : 'Activate'}</button>`
                            : ''
                        }
                      </div>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>

        <aside class="card">
          <h3>Issue New RFID / NFC Card</h3>
          <p class="muted-sm">Onboard contractor manpower or permanent staff.</p>
          <form id="issue-card-form" class="form-stack">
            <label class="field"><span>Worker / Employee Name *</span>
              <input required data-cform="fullName" value="${esc(ui.newCard.fullName)}" placeholder="e.g. Mahesh Rane" />
            </label>
            <label class="field"><span>Contractor Firm / Dept *</span>
              <input required data-cform="contractorFirm" value="${esc(ui.newCard.contractorFirm)}" placeholder="e.g. Alpha Mechanicals" />
            </label>
            <label class="field"><span>Department</span>
              <input data-cform="department" value="${esc(ui.newCard.department)}" />
            </label>
            <label class="field"><span>Gate Access Scope</span>
              <select data-cform="assignedGate">
                <option value="Both" ${ui.newCard.assignedGate === 'Both' ? 'selected' : ''}>Both Gates</option>
                <option value="Gate 1" ${ui.newCard.assignedGate === 'Gate 1' ? 'selected' : ''}>Gate 1 Only</option>
                <option value="Gate 2" ${ui.newCard.assignedGate === 'Gate 2' ? 'selected' : ''}>Gate 2 Only</option>
              </select>
            </label>
            <button type="submit" class="btn btn-primary" ${canManageCards ? '' : 'disabled'}>+ Issue Smart Card</button>
            ${
              !canManageCards
                ? '<p class="hint-text">Switch RBAC Role to Super Admin or Gate 2 Safety Officer to issue cards.</p>'
                : ''
            }
          </form>
        </aside>
      </div>
    `;
  } else {
    const activeAtGate = appState.visitors.filter(
      (v) => v.gate === ui.guardGate && v.status !== 'Checked Out'
    );
    bodyHtml = `
      <div class="mobile-showcase-wrap">
        <div class="mobile-explain card">
          <span class="pill pill-indigo">Android &amp; iOS Guard App Preview</span>
          <h2>Gate Security Mobile Companion</h2>
          <p class="muted">
            Demonstrates the mobile app for security personnel stationed at Gate 1 and Gate 2—allowing
            quick pass scanning, RFID lookup, and instant host approval verification synced directly to Cloudflare D1.
          </p>
          <ul class="feature-list">
            <li>Try scanning pass code <code>G1-4822</code> or <code>CTR-2041</code> inside the phone frame</li>
            <li>Switch between Gate 1 and Gate 2 terminals</li>
            <li>Every mobile action updates the Web Admin Dashboard &amp; Live Feed</li>
          </ul>
        </div>
        <div class="phone-bezel">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            <div class="phone-topbar">
              <div><strong>PS GateGuard</strong><div class="muted-xs">Android / iOS • Live Sync</div></div>
              <select class="select-xs" data-bind="guardGate">
                <option value="Gate 1" ${ui.guardGate === 'Gate 1' ? 'selected' : ''}>Gate 1</option>
                <option value="Gate 2" ${ui.guardGate === 'Gate 2' ? 'selected' : ''}>Gate 2</option>
              </select>
            </div>
            <form id="guard-scan-form" class="phone-scan-box">
              <label class="muted-xs">Scan QR Pass / Enter RFID or Name</label>
              <div class="toolbar-inline">
                <input data-bind="guardScanText" value="${esc(ui.guardScanText)}" placeholder="e.g. G1-4822 or CTR-2041" />
                <button type="submit" class="btn btn-primary btn-xs">Verify</button>
              </div>
            </form>
            ${ui.guardToast ? `<div class="phone-toast">${esc(ui.guardToast)}</div>` : ''}
            <div class="phone-section-title">Pending &amp; Active at ${esc(ui.guardGate)}</div>
            <div class="phone-list">
              ${activeAtGate
                .map(
                  (v) => `
                <div class="phone-card-item">
                  <div>
                    <strong>${esc(v.fullName)}</strong>
                    <div class="muted-xs">${esc(v.passCode)} • ${esc(v.company)}</div>
                  </div>
                  <button type="button" class="btn btn-secondary btn-xs" data-action="vis-status" data-id="${esc(v.id)}" data-status="${v.status === 'Pending Approval' ? 'Checked In' : 'Checked Out'}">
                    ${v.status === 'Pending Approval' ? 'Approve' : 'Check Out'}
                  </button>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack-lg">
      <div class="module-bar">
        <div class="subtab-group">
          <button type="button" class="subtab ${ui.visitorSubTab === 'dashboard' ? 'active' : ''}" data-action="vis-subtab" data-sub="dashboard">📊 Two-Gate Admin</button>
          <button type="button" class="subtab ${ui.visitorSubTab === 'checkin' ? 'active' : ''}" data-action="vis-subtab" data-sub="checkin">🪪 Visitor Check-In &amp; Face Liveness</button>
          <button type="button" class="subtab ${ui.visitorSubTab === 'cards' ? 'active' : ''}" data-action="vis-subtab" data-sub="cards">💳 Card Employees &amp; RFID</button>
          <button type="button" class="subtab ${ui.visitorSubTab === 'mobile' ? 'active' : ''}" data-action="vis-subtab" data-sub="mobile">📱 Guard Mobile App (iOS/Android)</button>
        </div>
        <div class="role-switcher">
          <label class="muted-sm">RBAC Role:</label>
          <select class="select-sm" data-bind="role">
            ${ROLES.map((r) => `<option value="${esc(r)}" ${ui.role === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <span class="kpi-label">Total Inside Premises</span>
          <div class="kpi-value-row"><strong>${m.totalInside}</strong><span>👥</span></div>
          <span class="muted-sm">${m.insideVisitorsCount} Visitors • ${m.insideCardsCount} Card Staff</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Gate 1 — Main Corporate</span>
          <div class="kpi-value-row"><strong>${m.gate1Count}</strong><span>🏢</span></div>
          <span class="muted-sm">Active headcount via Gate 1</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Gate 2 — Industrial Bay</span>
          <div class="kpi-value-row"><strong>${m.gate2Count}</strong><span>🏭</span></div>
          <span class="muted-sm">Contractors &amp; Plant Manpower</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Safety &amp; Clearance Rate</span>
          <div class="kpi-value-row"><strong>${m.compliancePct}%</strong><span>🦺</span></div>
          <span class="muted-sm">${m.pendingCount} pending host approvals</span>
        </div>
      </div>

      ${bodyHtml}
    </div>
  `;
}

function renderCanteenProject() {
  const cm = getCanteenMetrics();
  const filtered = appState.canteenFeedback.filter((f) => {
    if (ui.canteenFilter !== 'All' && f.canteen !== ui.canteenFilter) return false;
    if (ui.statusFilter !== 'All' && f.status !== ui.statusFilter) return false;
    return true;
  });
  const selectedTicket =
    appState.canteenFeedback.find((t) => t.id === ui.selectedTicketId) ||
    filtered[0] ||
    null;

  let bodyHtml = '';

  if (ui.canteenSubTab === 'kiosk') {
    bodyHtml = `
      <div id="kiosk-shell" class="kiosk-shell">
        <div class="kiosk-topbar">
          <div class="kiosk-brand">
            <span style="font-size:1.35rem">🖥️</span>
            <div>
              <strong>Corporate Canteen Feedback Kiosk</strong>
              <div class="muted-xs">Touchscreen Kiosk Mode • PS DigiLabs</div>
            </div>
          </div>
          <div class="toolbar-inline">
            <div class="segmented">
              <button type="button" class="${ui.kioskCanteen === 'Canteen A' ? 'active' : ''}" data-action="kiosk-canteen" data-val="Canteen A">Canteen A (Executive)</button>
              <button type="button" class="${ui.kioskCanteen === 'Canteen B' ? 'active' : ''}" data-action="kiosk-canteen" data-val="Canteen B">Canteen B (Plant)</button>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-action="kiosk-fullscreen">
              ${document.fullscreenElement ? 'Exit Fullscreen' : '⛶ Fullscreen Kiosk'}
            </button>
          </div>
        </div>

        ${
          ui.kioskSubmitted
            ? `<div class="kiosk-thankyou">
                <div style="font-size:3.2rem">✅</div>
                <h2>Thank You for Your Feedback!</h2>
                <p>Ticket <strong>${esc(ui.kioskSubmitted.ticketNo)}</strong> logged for <strong>${esc(ui.kioskSubmitted.canteen)}</strong> (${esc(ui.kioskSubmitted.category)}).</p>
                <div class="pill pill-blue">⏱ Auto-resetting kiosk in ${ui.kioskCountdown}s...</div>
                <button type="button" class="btn btn-primary" data-action="kiosk-reset">Submit Another Feedback Now</button>
              </div>`
            : `<form id="kiosk-form" class="kiosk-body">
                <div class="kiosk-section">
                  <div class="kiosk-step-head"><span class="step-num">1</span><h3>Employee Identification (QR / RFID / ID)</h3></div>
                  <div class="quick-id-bar">
                    <button type="button" class="touch-chip ${ui.kioskAuthMethod === 'RFID Tap' ? 'selected' : ''}" data-action="kiosk-badge" data-method="RFID Tap" data-id="CTR-2041" data-name="Arjun Patel">💳 Simulate RFID Tap (CTR-2041)</button>
                    <button type="button" class="touch-chip ${ui.kioskAuthMethod === 'QR Badge' ? 'selected' : ''}" data-action="kiosk-badge" data-method="QR Badge" data-id="EMP-1089" data-name="Neha Kulkarni">📱 Simulate QR Badge (EMP-1089)</button>
                    <button type="button" class="touch-chip ${ui.kioskAuthMethod === 'Employee ID' ? 'selected' : ''}" data-action="kiosk-badge" data-method="Employee ID" data-id="${esc(ui.kioskEmpId)}" data-name="${esc(ui.kioskEmpName)}">🪪 Manual Employee ID</button>
                    <button type="button" class="touch-chip ${ui.kioskAuthMethod === 'Anonymous' ? 'selected' : ''}" data-action="kiosk-badge" data-method="Anonymous" data-id="ANON" data-name="Anonymous Employee">🕶️ Anonymous Mode</button>
                  </div>
                  ${
                    ui.kioskAuthMethod !== 'Anonymous'
                      ? `<div class="grid-2" style="margin-top:12px">
                          <label class="field"><span>Employee / Contractor ID</span>
                            <input data-bind="kioskEmpId" value="${esc(ui.kioskEmpId)}" />
                          </label>
                          <label class="field"><span>Employee Name</span>
                            <input data-bind="kioskEmpName" value="${esc(ui.kioskEmpName)}" />
                          </label>
                        </div>`
                      : ''
                  }
                </div>

                <div class="kiosk-section">
                  <div class="kiosk-step-head"><span class="step-num">2</span><h3>How was your experience at ${esc(ui.kioskCanteen)} today?</h3></div>
                  <div class="sentiment-grid">
                    ${SENTIMENTS.map(
                      (s) => `
                      <button type="button" class="sentiment-tile ${ui.kioskRating === s.rating ? 'selected' : ''}" data-action="kiosk-rating" data-val="${s.rating}">
                        <span class="sentiment-emoji">${s.emoji}</span>
                        <strong>${esc(s.label)}</strong>
                        <span class="muted-xs">${s.rating} / 5</span>
                      </button>
                    `
                    ).join('')}
                  </div>
                </div>

                <div class="kiosk-section">
                  <div class="kiosk-step-head"><span class="step-num">3</span><h3>Select Area / Category</h3></div>
                  <div class="category-grid">
                    ${CATEGORIES.map(
                      (c) => `
                      <button type="button" class="category-tile ${ui.kioskCategory === c.id ? 'selected' : ''}" data-action="kiosk-cat" data-val="${esc(c.id)}">
                        <span class="category-icon">${c.icon}</span>
                        <span>${esc(c.id)}</span>
                      </button>
                    `
                    ).join('')}
                  </div>
                </div>

                <div class="grid-2">
                  <div class="kiosk-section">
                    <div class="kiosk-step-head"><span class="step-num">4</span><h3>Details &amp; Optional Photo</h3></div>
                    <label class="field"><span>Feedback / Suggestion</span>
                      <textarea rows="3" data-bind="kioskComment" placeholder="Tap to type suggestion, dish feedback, or hygiene alert...">${esc(ui.kioskComment)}</textarea>
                    </label>
                    <div style="margin-top:12px">
                      ${renderCameraBox('kiosk', 'Optional Meal / Hygiene Photo', 'photo', ui.kioskPhoto)}
                    </div>
                  </div>

                  <div class="kiosk-section">
                    <div class="kiosk-step-head"><span class="step-num">5</span><h3>Digital Signature Sign-Off</h3></div>
                    <div class="signature-wrap">
                      <div class="signature-toolbar">
                        <span class="signature-label">✍️ Digital Signature (Touch / Mouse)</span>
                        <button type="button" class="btn btn-ghost btn-xs" data-action="sig-clear">Clear</button>
                      </div>
                      <div class="signature-canvas-box">
                        <canvas id="sig-canvas" width="480" height="160" class="signature-canvas"></canvas>
                        ${!ui.kioskSignature ? '<span class="signature-placeholder" id="sig-placeholder">Sign here</span>' : ''}
                      </div>
                    </div>
                    <button type="submit" class="btn btn-primary kiosk-submit-btn">✓ Submit Feedback to ${esc(ui.kioskCanteen)} Desk</button>
                  </div>
                </div>
              </form>`
        }
      </div>
    `;
  } else if (ui.canteenSubTab === 'admin') {
    bodyHtml = `
      <div class="grid-main-side">
        <section class="card">
          <div class="card-header-row">
            <div>
              <h2>Feedback Tracking &amp; Resolution Queue</h2>
              <p class="muted-sm">Centralized management across Canteen A &amp; Canteen B</p>
            </div>
            <div class="toolbar-inline">
              <select class="select-sm" data-bind="canteenFilter">
                <option value="All" ${ui.canteenFilter === 'All' ? 'selected' : ''}>All Canteens</option>
                <option value="Canteen A" ${ui.canteenFilter === 'Canteen A' ? 'selected' : ''}>Canteen A</option>
                <option value="Canteen B" ${ui.canteenFilter === 'Canteen B' ? 'selected' : ''}>Canteen B</option>
              </select>
              <select class="select-sm" data-bind="statusFilter">
                <option value="All" ${ui.statusFilter === 'All' ? 'selected' : ''}>All Statuses</option>
                ${WORKFLOW_STATUSES.map((st) => `<option value="${esc(st)}" ${ui.statusFilter === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-secondary btn-sm" data-action="export-canteen">⬇ Export CSV</button>
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Ticket &amp; Canteen</th>
                  <th>Employee &amp; Auth</th>
                  <th>Rating &amp; Category</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((t) => {
                    const stCls =
                      t.status === 'Resolved'
                        ? 'pill-green'
                        : t.status === 'New'
                        ? 'pill-red'
                        : 'pill-amber';
                    return `
                      <tr class="clickable-row ${selectedTicket?.id === t.id ? 'selected-row' : ''}" data-action="select-ticket" data-id="${esc(t.id)}">
                        <td><strong class="mono-xs">${esc(t.ticketNo)}</strong><div>${esc(t.canteen)}</div></td>
                        <td><div>${esc(t.employeeName)}</div><div class="muted-xs">${esc(t.authMethod)} • ${esc(t.employeeId)}</div></td>
                        <td><div><strong>${Number(t.rating)}/5</strong> (${esc(t.sentiment)})</div><div class="muted-sm">${esc(t.category)}</div></td>
                        <td><span class="pill ${stCls}">${esc(t.status)}</span></td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div style="margin-top:20px">
            <h3>Feedback Volume by Category</h3>
            <div class="bar-stack">
              ${cm.byCategory
                .map(
                  (r) => `
                <div class="bar-row">
                  <span>${r.icon} ${esc(r.category || r.id)}</span>
                  <div class="bar-track"><div class="bar-fill indigo" style="width:${Math.min(100, Math.round((r.count / Math.max(1, cm.total)) * 100))}%"></div></div>
                  <strong>${r.count}</strong>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <aside class="card">
          ${
            selectedTicket
              ? `<div class="stack-md">
                  <div class="card-header-row">
                    <div><span class="mono-xs">${esc(selectedTicket.ticketNo)}</span><h3>${esc(selectedTicket.category)}</h3></div>
                    <span class="pill ${selectedTicket.status === 'Resolved' ? 'pill-green' : 'pill-amber'}">${esc(selectedTicket.status)}</span>
                  </div>
                  <p class="ticket-quote">“${esc(selectedTicket.comment)}”</p>
                  <div class="muted-sm">
                    <strong>Canteen:</strong> ${esc(selectedTicket.canteen)}<br/>
                    <strong>Submitted by:</strong> ${esc(selectedTicket.employeeName)} (${esc(selectedTicket.authMethod)})<br/>
                    <strong>Assigned Owner:</strong> ${esc(selectedTicket.assignedTo)}
                  </div>
                  ${selectedTicket.photoData ? `<div><span class="muted-xs">ATTACHED PHOTO</span><img src="${esc(selectedTicket.photoData)}" alt="Photo" class="pass-photo" /></div>` : ''}
                  ${selectedTicket.signatureData ? `<div><span class="muted-xs">EMPLOYEE DIGITAL SIGNATURE</span><img src="${esc(selectedTicket.signatureData)}" alt="Signature" class="signature-preview" /></div>` : ''}
                  <label class="field"><span>Manager Resolution Note</span>
                    <textarea rows="3" data-bind="noteDraft" placeholder="Add corrective action taken...">${esc(ui.noteDraft)}</textarea>
                  </label>
                  <div>
                    <span class="muted-xs">ADVANCE RESOLUTION WORKFLOW</span>
                    <div class="workflow-btn-grid">
                      ${WORKFLOW_STATUSES.map(
                        (st) => `
                        <button type="button" class="btn btn-xs ${selectedTicket.status === st ? 'btn-primary' : 'btn-secondary'}" data-action="ticket-status" data-id="${esc(selectedTicket.id)}" data-status="${esc(st)}">${esc(st)}</button>
                      `
                      ).join('')}
                    </div>
                  </div>
                </div>`
              : '<p class="muted">Select a ticket to manage its resolution workflow.</p>'
          }
        </aside>
      </div>
    `;
  } else {
    const openTickets = appState.canteenFeedback.filter((f) => f.status !== 'Resolved');
    bodyHtml = `
      <div class="mobile-showcase-wrap">
        <div class="mobile-explain card">
          <span class="pill pill-teal">Management Android &amp; iOS App Preview</span>
          <h2>Canteen Manager Mobile Alerts</h2>
          <p class="muted">
            Demonstrates the mobile app for Canteen Supervisors &amp; Facility Managers—pushing real-time alerts
            whenever an employee logs a 1-star or 2-star kiosk issue, with instant workflow triage synced to Cloudflare D1.
          </p>
          <ul class="feature-list">
            <li>Submit a 1-star or 2-star ticket in the Touchscreen Kiosk tab to watch it appear live here</li>
            <li>Tap <strong>Acknowledge</strong> or <strong>Resolve</strong> directly from the phone frame</li>
            <li>Tracks SLA accountability across both Canteen A &amp; Canteen B</li>
          </ul>
        </div>

        <div class="phone-bezel">
          <div class="phone-notch"></div>
          <div class="phone-screen">
            <div class="phone-topbar">
              <div><strong>PS CanteenOps</strong><div class="muted-xs">Manager App • iOS / Android</div></div>
              <span class="pill pill-red">⚠ ${cm.urgentOpen.length} Urgent</span>
            </div>
            <div class="phone-score-row">
              <div class="phone-score-box"><span class="muted-xs">Canteen A</span><strong>${cm.avgA} ★</strong></div>
              <div class="phone-score-box"><span class="muted-xs">Canteen B</span><strong>${cm.avgB} ★</strong></div>
            </div>
            <div class="phone-section-title">Active Escalations &amp; Tickets</div>
            <div class="phone-list">
              ${openTickets
                .map(
                  (t) => `
                <div class="phone-card-item vertical">
                  <div class="card-header-row">
                    <strong class="mono-xs">${esc(t.ticketNo)} • ${esc(t.canteen)}</strong>
                    <span class="pill ${t.rating <= 2 ? 'pill-red' : 'pill-amber'}">${Number(t.rating)}/5</span>
                  </div>
                  <div class="muted-xs"><strong>${esc(t.category)}:</strong> ${esc(t.comment)}</div>
                  <div class="toolbar-inline" style="margin-top:6px">
                    ${
                      t.status === 'New'
                        ? `<button type="button" class="btn btn-secondary btn-xs" data-action="ticket-status" data-id="${esc(t.id)}" data-status="Acknowledged">Acknowledge</button>`
                        : ''
                    }
                    <button type="button" class="btn btn-primary btn-xs" data-action="ticket-status" data-id="${esc(t.id)}" data-status="Resolved">Mark Resolved</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="stack-lg">
      <div class="module-bar">
        <div class="subtab-group">
          <button type="button" class="subtab ${ui.canteenSubTab === 'kiosk' ? 'active' : ''}" data-action="can-subtab" data-sub="kiosk">🖥️ Interactive Touchscreen Kiosk</button>
          <button type="button" class="subtab ${ui.canteenSubTab === 'admin' ? 'active' : ''}" data-action="can-subtab" data-sub="admin">📊 Admin &amp; Resolution Workflow</button>
          <button type="button" class="subtab ${ui.canteenSubTab === 'mobile' ? 'active' : ''}" data-action="can-subtab" data-sub="mobile">📱 Manager Mobile App (iOS/Android)</button>
        </div>
        <span class="pill pill-teal">🍽️ 2 Corporate Canteens Connected</span>
      </div>

      <div class="grid-4">
        <div class="kpi-card">
          <span class="kpi-label">Overall Satisfaction</span>
          <div class="kpi-value-row"><strong>${cm.avgAll} / 5</strong><span>⭐</span></div>
          <span class="muted-sm">${cm.total} total kiosk submissions</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Canteen A (Executive)</span>
          <div class="kpi-value-row"><strong>${cm.avgA} / 5</strong><span>🍽️</span></div>
          <span class="muted-sm">Kiosk Terminal #1 Online</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Canteen B (Plant Staff)</span>
          <div class="kpi-value-row"><strong>${cm.avgB} / 5</strong><span>🍱</span></div>
          <span class="muted-sm">Kiosk Terminal #2 Online</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Ticket Resolution Rate</span>
          <div class="kpi-value-row"><strong>${cm.resolutionRate}%</strong><span>✅</span></div>
          <span class="muted-sm">${cm.openCount} open • ${cm.urgentOpen.length} urgent alerts</span>
        </div>
      </div>

      ${bodyHtml}
    </div>
  `;
}

function attachSignatureCanvas() {
  const canvas = document.getElementById('sig-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (ui.kioskSignature) {
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = ui.kioskSignature;
  }

  let drawing = false;
  const coords = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };

  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    const p = coords(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    drawing = true;
    const ph = document.getElementById('sig-placeholder');
    if (ph) ph.style.display = 'none';
  };

  canvas.onpointermove = (e) => {
    if (!drawing) return;
    const p = coords(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const finish = () => {
    if (!drawing) return;
    drawing = false;
    ui.kioskSignature = canvas.toDataURL('image/png');
  };
  canvas.onpointerup = finish;
  canvas.onpointercancel = finish;
}

function render() {
  const root = document.getElementById('root');
  if (!root) return;

  const content =
    ui.tab === 'overview'
      ? renderOverview()
      : ui.tab === 'visitor'
      ? renderVisitorProject()
      : renderCanteenProject();

  root.innerHTML = `
    <div class="app-shell">
      ${
        ui.embed
          ? `<div class="embed-bar">
              <div class="embed-tabs">
                <button type="button" class="primary-tab ${ui.tab === 'overview' ? 'active' : ''}" data-action="nav-tab" data-tab="overview">Overview</button>
                <button type="button" class="primary-tab ${ui.tab === 'visitor' ? 'active' : ''}" data-action="nav-tab" data-tab="visitor">Project 1: Visitor &amp; Manpower</button>
                <button type="button" class="primary-tab ${ui.tab === 'canteen' ? 'active' : ''}" data-action="nav-tab" data-tab="canteen">Project 2: Canteen Kiosk</button>
              </div>
              <span class="pill ${ui.backendMode === 'edge-d1' ? 'pill-green' : 'pill-blue'}">☁️ ${ui.backendMode === 'edge-d1' ? 'Cloudflare D1' : 'Local Demo'}</span>
            </div>`
          : `<header class="top-nav">
        <div class="top-nav-inner">
          <div class="brand-block">
            <div class="brand-mark">PS</div>
            <div>
              <div class="brand-title-row">
                <strong>PS DigiLabs</strong>
                <a href="https://www.psdigilabs.in" target="_blank" rel="noreferrer" class="brand-link">www.psdigilabs.in ↗</a>
              </div>
              <span class="muted-xs">Enterprise Outsourcing Capability Showcase</span>
            </div>
          </div>
          <nav class="primary-tabs">
            <button type="button" class="primary-tab ${ui.tab === 'overview' ? 'active' : ''}" data-action="nav-tab" data-tab="overview">Overview &amp; Architecture</button>
            <button type="button" class="primary-tab ${ui.tab === 'visitor' ? 'active' : ''}" data-action="nav-tab" data-tab="visitor">Project 1: Visitor &amp; Manpower</button>
            <button type="button" class="primary-tab ${ui.tab === 'canteen' ? 'active' : ''}" data-action="nav-tab" data-tab="canteen">Project 2: Canteen Kiosk</button>
          </nav>
          <div class="nav-utilities">
            <span class="pill ${ui.backendMode === 'edge-d1' ? 'pill-green' : 'pill-blue'}">
              ☁️ ${ui.backendMode === 'edge-d1' ? 'Cloudflare D1' : 'Cloudflare Local Mode'}
            </span>
            <button type="button" class="btn btn-ghost btn-xs" data-action="reset-demo">↺ Reset Demo</button>
          </div>
        </div>
      </header>`
      }
      <main class="main-container">${content}</main>
      ${
        ui.embed
          ? ''
          : `<footer class="app-footer">
        <div class="footer-inner">
          <span>🛡️ Built for client evaluation by <strong>PS DigiLabs (www.psdigilabs.in)</strong></span>
          <span class="muted-xs">Cloudflare Workers + D1 Free Tier • Mobile Guard &amp; Canteen Kiosk Prototypes</span>
        </div>
      </footer>`
      }
    </div>
  `;

  attachSignatureCanvas();

  if (ui.camActive && activeStream) {
    const vid = document.getElementById('live-cam-video');
    if (vid && vid.srcObject !== activeStream) {
      vid.srcObject = activeStream;
    }
  }
}

function startKioskResetTimer() {
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    if (!ui.kioskSubmitted) {
      clearInterval(countdownTimer);
      return;
    }
    if (ui.kioskCountdown <= 1) {
      clearInterval(countdownTimer);
      ui.kioskSubmitted = null;
      ui.kioskCountdown = 0;
      ui.kioskRating = 5;
      ui.kioskCategory = 'Food Quality';
      ui.kioskComment = '';
      ui.kioskSignature = '';
      ui.kioskPhoto = '';
      render();
    } else {
      ui.kioskCountdown -= 1;
      render();
    }
  }, 1000);
}

// Event Delegation
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === 'nav-tab') {
    stopCamera();
    ui.tab = btn.dataset.tab;
    render();
  } else if (action === 'vis-subtab') {
    stopCamera();
    ui.visitorSubTab = btn.dataset.sub;
    render();
  } else if (action === 'can-subtab') {
    stopCamera();
    ui.canteenSubTab = btn.dataset.sub;
    render();
  } else if (action === 'copy-pitch') {
    const pitch = `Hi Kanhaiya,\n\nWe are PS DigiLabs (https://www.psdigilabs.in), a software development agency ready to take full end-to-end ownership of both client projects.\n\nWe built a live interactive prototype hosted on Cloudflare covering both scopes:\n1) Visitor & Contractor Manpower Management (Two-Gate live tracking, Face Liveness & Photo Capture, Safety/PPE clearance, RFID/NFC cards, RBAC & Guard Mobile App)\n2) Corporate Canteen Kiosk Management (Touchscreen Kiosk across 2 canteens, QR/RFID/Employee ID auth, Icon Feedback, Digital Signature Pad, Ticket Resolution & Manager Mobile App)\n\nLive Interactive Demo: ${window.location.origin}\n\nHappy to review the detailed SOW over LinkedIn DM or WhatsApp.`;
    try {
      await navigator.clipboard.writeText(pitch);
      ui.copiedPitch = true;
      render();
      setTimeout(() => {
        ui.copiedPitch = false;
        render();
      }, 2200);
    } catch {}
  } else if (action === 'reset-demo') {
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data.state) appState = data.state;
        if (data.mode) ui.backendMode = data.mode;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        } catch {}
        render();
      }
    } catch {}
  } else if (action === 'vis-status') {
    const id = btn.dataset.id;
    const nextStatus = btn.dataset.status;
    const nowIso = new Date().toISOString();
    const target = appState.visitors.find((v) => v.id === id);
    if (target) {
      appState.visitors = appState.visitors.map((v) =>
        v.id === id
          ? {
              ...v,
              status: nextStatus,
              checkOutAt: nextStatus === 'Checked Out' ? nowIso : v.checkOutAt,
            }
          : v
      );
      appState.gateEvents = [
        {
          id: `evt-${Date.now()}`,
          subjectName: target.fullName,
          subjectType: target.visitorType,
          gate: target.gate,
          direction: nextStatus === 'Checked Out' ? 'EXIT' : 'ENTRY',
          method: 'QR Badge',
          operatorRole: ui.role,
          timestamp: nowIso,
        },
        ...appState.gateEvents,
      ];
      if (ui.visitorSubTab === 'mobile') {
        ui.guardToast = `${target.fullName} (${target.passCode}) marked ${nextStatus} at ${ui.guardGate}`;
      }
      await saveState();
      render();
    }
  } else if (action === 'rfid-tap') {
    const emp = appState.cardEmployees.find((c) => c.id === btn.dataset.id);
    if (emp) {
      if (emp.cardStatus !== 'Active') {
        ui.simFeedback = `ACCESS DENIED: ${emp.fullName}'s card (${emp.cardUid}) is ${emp.cardStatus}.`;
      } else if (emp.assignedGate !== 'Both' && emp.assignedGate !== ui.simGate) {
        ui.simFeedback = `GATE RESTRICTED: ${emp.fullName} is authorized only for ${emp.assignedGate}, not ${ui.simGate}.`;
      } else {
        const nowIso = new Date().toISOString();
        const nextInside = !emp.insidePremises;
        appState.cardEmployees = appState.cardEmployees.map((c) =>
          c.id === emp.id
            ? {
                ...c,
                insidePremises: nextInside,
                lastGate: ui.simGate,
                lastScanAt: nowIso,
              }
            : c
        );
        appState.gateEvents = [
          {
            id: `evt-${Date.now()}`,
            subjectName: emp.fullName,
            subjectType: 'Card Employee',
            gate: ui.simGate,
            direction: nextInside ? 'ENTRY' : 'EXIT',
            method: 'RFID/NFC',
            operatorRole: 'Turnstile Reader',
            timestamp: nowIso,
          },
          ...appState.gateEvents,
        ];
        ui.simFeedback = `${nextInside ? 'ENTRY GRANTED' : 'EXIT RECORDED'} at ${ui.simGate}: ${emp.fullName} (${emp.cardUid})`;
        await saveState();
      }
      render();
    }
  } else if (action === 'toggle-card') {
    appState.cardEmployees = appState.cardEmployees.map((c) =>
      c.id === btn.dataset.id
        ? { ...c, cardStatus: c.cardStatus === 'Active' ? 'Suspended' : 'Active' }
        : c
    );
    await saveState();
    render();
  } else if (action === 'export-visitors') {
    exportCsv(
      'psdigilabs-visitor-manpower-report.csv',
      ['Pass Code', 'Name', 'Type', 'Company', 'Host', 'Gate', 'Status', 'Safety', 'PPE', 'Liveness', 'Check-In', 'Check-Out'],
      appState.visitors.map((v) => [
        v.passCode,
        v.fullName,
        v.visitorType,
        v.company,
        v.hostName,
        v.gate,
        v.status,
        v.safetyCleared,
        v.ppeVerified,
        `${v.livenessScore}%`,
        v.checkInAt,
        v.checkOutAt || '',
      ])
    );
  } else if (action === 'cam-start') {
    await startCamera(btn.dataset.target);
  } else if (action === 'cam-stop') {
    stopCamera();
    render();
  } else if (action === 'cam-retake') {
    if (btn.dataset.target === 'visitor') {
      ui.visitorForm.photoData = '';
      ui.visitorForm.livenessScore = 0;
    } else {
      ui.kioskPhoto = '';
    }
    render();
  } else if (action === 'cam-sim') {
    const target = btn.dataset.target;
    const url = simulatedSnapshot(
      target === 'visitor' ? 'FACE + LIVENESS: 98%' : 'KIOSK PHOTO SNAPSHOT'
    );
    if (target === 'visitor') {
      ui.visitorForm.photoData = url;
      ui.visitorForm.livenessScore = 98;
    } else {
      ui.kioskPhoto = url;
    }
    render();
  } else if (action === 'cam-snap') {
    const vid = document.getElementById('live-cam-video');
    if (vid) {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 240;
      c.getContext('2d').drawImage(vid, 0, 0, 320, 240);
      const url = c.toDataURL('image/jpeg', 0.82);
      if (btn.dataset.target === 'visitor') {
        ui.visitorForm.photoData = url;
        ui.visitorForm.livenessScore = 98;
      } else {
        ui.kioskPhoto = url;
      }
      stopCamera();
      render();
    }
  } else if (action === 'kiosk-canteen') {
    ui.kioskCanteen = btn.dataset.val;
    render();
  } else if (action === 'kiosk-fullscreen') {
    const el = document.getElementById('kiosk-shell');
    if (el) {
      try {
        if (!document.fullscreenElement) await el.requestFullscreen();
        else await document.exitFullscreen();
      } catch {}
    }
  } else if (action === 'kiosk-badge') {
    ui.kioskAuthMethod = btn.dataset.method;
    ui.kioskEmpId = btn.dataset.id;
    ui.kioskEmpName = btn.dataset.name;
    render();
  } else if (action === 'kiosk-rating') {
    ui.kioskRating = Number(btn.dataset.val);
    render();
  } else if (action === 'kiosk-cat') {
    ui.kioskCategory = btn.dataset.val;
    render();
  } else if (action === 'sig-clear') {
    ui.kioskSignature = '';
    render();
  } else if (action === 'kiosk-reset') {
    if (countdownTimer) clearInterval(countdownTimer);
    ui.kioskSubmitted = null;
    ui.kioskCountdown = 0;
    ui.kioskRating = 5;
    ui.kioskCategory = 'Food Quality';
    ui.kioskComment = '';
    ui.kioskSignature = '';
    ui.kioskPhoto = '';
    render();
  } else if (action === 'select-ticket') {
    ui.selectedTicketId = btn.dataset.id;
    const found = appState.canteenFeedback.find((t) => t.id === ui.selectedTicketId);
    ui.noteDraft = found?.resolutionNote || '';
    render();
  } else if (action === 'ticket-status') {
    const id = btn.dataset.id;
    const st = btn.dataset.status;
    const nowIso = new Date().toISOString();
    appState.canteenFeedback = appState.canteenFeedback.map((t) =>
      t.id === id
        ? {
            ...t,
            status: st,
            resolutionNote:
              ui.noteDraft.trim() ||
              (ui.canteenSubTab === 'mobile' && st === 'Resolved'
                ? 'Resolved via Canteen Manager Mobile App'
                : t.resolutionNote),
            updatedAt: nowIso,
          }
        : t
    );
    await saveState();
    render();
  } else if (action === 'export-canteen') {
    exportCsv(
      'psdigilabs-canteen-feedback-report.csv',
      ['Ticket', 'Canteen', 'Employee ID', 'Name', 'Auth Method', 'Rating', 'Category', 'Status', 'Comment', 'Resolution Note', 'Created'],
      appState.canteenFeedback.map((f) => [
        f.ticketNo,
        f.canteen,
        f.employeeId,
        f.employeeName,
        f.authMethod,
        f.rating,
        f.category,
        f.status,
        f.comment,
        f.resolutionNote || '',
        f.createdAt,
      ])
    );
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.bind) {
    ui[t.dataset.bind] = t.value;
    render();
  } else if (t.dataset.vform) {
    ui.visitorForm[t.dataset.vform] = t.value;
  } else if (t.dataset.vcheck) {
    ui.visitorForm[t.dataset.vcheck] = t.checked;
  } else if (t.dataset.cform) {
    ui.newCard[t.dataset.cform] = t.value;
  }
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.bind) {
    ui[t.dataset.bind] = t.value;
  } else if (t.dataset.vform) {
    ui.visitorForm[t.dataset.vform] = t.value;
  } else if (t.dataset.cform) {
    ui.newCard[t.dataset.cform] = t.value;
  }
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (form.id === 'visitor-checkin-form') {
    const vf = ui.visitorForm;
    if (!vf.fullName.trim() || !vf.company.trim()) return;
    const nowIso = new Date().toISOString();
    const passCode = `${vf.gate === 'Gate 1' ? 'G1' : 'G2'}-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      id: `vis-${Date.now()}`,
      passCode,
      fullName: vf.fullName.trim(),
      phone: vf.phone.trim() || '+91 98000 00000',
      company: vf.company.trim(),
      visitorType: vf.visitorType,
      hostName: vf.hostName.trim() || 'Department Host',
      purpose: vf.purpose.trim() || 'Scheduled Facility Visit',
      gate: vf.gate,
      status: vf.safetyCleared ? 'Checked In' : 'Pending Approval',
      safetyCleared: vf.safetyCleared,
      ppeVerified: vf.ppeVerified,
      livenessScore: vf.livenessScore || 97,
      photoData: vf.photoData || undefined,
      checkInAt: nowIso,
    };
    appState.visitors = [record, ...appState.visitors];
    appState.gateEvents = [
      {
        id: `evt-${Date.now()}`,
        subjectName: record.fullName,
        subjectType: record.visitorType,
        gate: record.gate,
        direction: 'ENTRY',
        method: vf.photoData ? 'Face + Liveness' : 'QR Badge',
        operatorRole: ui.role,
        timestamp: nowIso,
      },
      ...appState.gateEvents,
    ];
    ui.generatedPass = record;
    ui.visitorForm = {
      ...vf,
      fullName: '',
      phone: '',
      company: '',
      purpose: '',
      photoData: '',
      livenessScore: 0,
    };
    await saveState();
    render();
  } else if (form.id === 'issue-card-form') {
    const nc = ui.newCard;
    if (!nc.fullName.trim() || !nc.contractorFirm.trim()) return;
    const uid = `RFID-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const code = `CTR-${Math.floor(2100 + Math.random() * 899)}`;
    appState.cardEmployees = [
      {
        id: `emp-${Date.now()}`,
        cardUid: uid,
        employeeCode: code,
        fullName: nc.fullName.trim(),
        contractorFirm: nc.contractorFirm.trim(),
        department: nc.department.trim() || 'Operations',
        assignedGate: nc.assignedGate,
        cardStatus: 'Active',
        insidePremises: false,
      },
      ...appState.cardEmployees,
    ];
    ui.newCard.fullName = '';
    ui.newCard.contractorFirm = '';
    await saveState();
    render();
  } else if (form.id === 'guard-scan-form') {
    const q = ui.guardScanText.trim().toLowerCase();
    if (!q) return;
    const vMatch = appState.visitors.find(
      (v) => v.passCode.toLowerCase() === q || v.fullName.toLowerCase().includes(q)
    );
    if (vMatch) {
      const nextStatus = vMatch.status === 'Checked In' ? 'Checked Out' : 'Checked In';
      const nowIso = new Date().toISOString();
      appState.visitors = appState.visitors.map((v) =>
        v.id === vMatch.id
          ? {
              ...v,
              status: nextStatus,
              checkOutAt: nextStatus === 'Checked Out' ? nowIso : v.checkOutAt,
            }
          : v
      );
      appState.gateEvents = [
        {
          id: `evt-${Date.now()}`,
          subjectName: vMatch.fullName,
          subjectType: vMatch.visitorType,
          gate: ui.guardGate,
          direction: nextStatus === 'Checked Out' ? 'EXIT' : 'ENTRY',
          method: 'QR Badge',
          operatorRole: 'Guard Mobile App',
          timestamp: nowIso,
        },
        ...appState.gateEvents,
      ];
      ui.guardToast = `${vMatch.fullName} (${vMatch.passCode}) marked ${nextStatus} at ${ui.guardGate}`;
      ui.guardScanText = '';
      await saveState();
      render();
      return;
    }
    const cMatch = appState.cardEmployees.find(
      (c) =>
        c.cardUid.toLowerCase() === q ||
        c.employeeCode.toLowerCase() === q ||
        c.fullName.toLowerCase().includes(q)
    );
    if (cMatch) {
      const nowIso = new Date().toISOString();
      const nextInside = !cMatch.insidePremises;
      appState.cardEmployees = appState.cardEmployees.map((c) =>
        c.id === cMatch.id
          ? {
              ...c,
              insidePremises: nextInside,
              lastGate: ui.guardGate,
              lastScanAt: nowIso,
            }
          : c
      );
      appState.gateEvents = [
        {
          id: `evt-${Date.now()}`,
          subjectName: cMatch.fullName,
          subjectType: 'Card Employee',
          gate: ui.guardGate,
          direction: nextInside ? 'ENTRY' : 'EXIT',
          method: 'RFID/NFC',
          operatorRole: 'Guard Mobile App',
          timestamp: nowIso,
        },
        ...appState.gateEvents,
      ];
      ui.guardToast = `${nextInside ? 'ENTRY' : 'EXIT'} recorded for ${cMatch.fullName} at ${ui.guardGate}`;
      ui.guardScanText = '';
      await saveState();
      render();
      return;
    }
    ui.guardToast = `No pass or RFID card matched "${ui.guardScanText}".`;
    render();
  } else if (form.id === 'kiosk-form') {
    const sentObj =
      SENTIMENTS.find((s) => s.rating === ui.kioskRating) || SENTIMENTS[0];
    const nowIso = new Date().toISOString();
    const ticketNo = `CK-${Math.floor(910 + Math.random() * 890)}`;
    const created = {
      id: `fb-${Date.now()}`,
      ticketNo,
      canteen: ui.kioskCanteen,
      employeeId: ui.kioskAuthMethod === 'Anonymous' ? 'ANON' : ui.kioskEmpId || 'EMP-000',
      employeeName:
        ui.kioskAuthMethod === 'Anonymous'
          ? 'Anonymous Employee'
          : ui.kioskEmpName || 'Verified Employee',
      authMethod: ui.kioskAuthMethod,
      rating: ui.kioskRating,
      sentiment: sentObj.label,
      category: ui.kioskCategory,
      comment:
        ui.kioskComment.trim() ||
        `${sentObj.label} rating submitted for ${ui.kioskCategory}.`,
      signatureData: ui.kioskSignature || undefined,
      photoData: ui.kioskPhoto || undefined,
      status: 'New',
      assignedTo:
        ui.kioskCanteen === 'Canteen A'
          ? 'Kavita Iyer (Canteen A Lead)'
          : 'Sandeep Rao (Canteen B Lead)',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    appState.canteenFeedback = [created, ...appState.canteenFeedback];
    ui.kioskSubmitted = created;
    ui.kioskCountdown = 5;
    ui.selectedTicketId = created.id;
    ui.noteDraft = '';
    await saveState();
    render();
    startKioskResetTimer();
  }
});

document.addEventListener('fullscreenchange', () => render());

hydrate();
