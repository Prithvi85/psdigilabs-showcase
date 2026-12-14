import { CSS_TEXT, CLIENT_JS } from './assets.js';

const HTML_DOC = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PS DigiLabs — Enterprise Gate &amp; Kiosk Solutions Demo</title>
    <meta
      name="description"
      content="Interactive showcase by PS DigiLabs (www.psdigilabs.in): Visitor & Contractor Manpower Management System + Corporate Canteen Kiosk Management."
    />
    <link rel="stylesheet" href="/styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/app.js"></script>
  </body>
</html>`;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function buildSeedRows() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60000).toISOString();
  return {
    visitors: [
      {
        id: 'vis-101',
        passCode: 'G2-4821',
        fullName: 'Rohan Deshmukh',
        phone: '+91 98201 44120',
        company: 'Apex Automation Pvt Ltd',
        visitorType: 'Contractor',
        hostName: 'Vikram Nair (Plant Ops)',
        purpose: 'PLC Panel Calibration - Bay 3',
        gate: 'Gate 2',
        status: 'Checked In',
        safetyCleared: true,
        ppeVerified: true,
        livenessScore: 99,
        checkInAt: minsAgo(145),
      },
      {
        id: 'vis-102',
        passCode: 'G1-4822',
        fullName: 'Meera Iyer',
        phone: '+91 99104 88321',
        company: 'KPMG Audit Partners',
        visitorType: 'Visitor',
        hostName: 'Ananya Sharma (Finance)',
        purpose: 'Q4 Compliance Review',
        gate: 'Gate 1',
        status: 'Checked In',
        safetyCleared: true,
        ppeVerified: false,
        livenessScore: 97,
        checkInAt: minsAgo(88),
      },
      {
        id: 'vis-103',
        passCode: 'G2-4823',
        fullName: 'Suresh Yadav',
        phone: '+91 97650 11209',
        company: 'Bharat HVAC Services',
        visitorType: 'Contractor',
        hostName: 'Rajesh Verma (Facilities)',
        purpose: 'Chiller Maintenance & Filter Check',
        gate: 'Gate 2',
        status: 'Pending Approval',
        safetyCleared: true,
        ppeVerified: true,
        livenessScore: 96,
        checkInAt: minsAgo(12),
      },
      {
        id: 'vis-104',
        passCode: 'G1-4819',
        fullName: 'Kabir Malhotra',
        phone: '+91 98112 50944',
        company: 'Delhivery Enterprise',
        visitorType: 'Vendor',
        hostName: 'Priya Menon (Logistics)',
        purpose: 'Server Rack Hardware Delivery',
        gate: 'Gate 1',
        status: 'Checked Out',
        safetyCleared: true,
        ppeVerified: true,
        livenessScore: 98,
        checkInAt: minsAgo(260),
        checkOutAt: minsAgo(190),
      },
    ],
    cardEmployees: [
      {
        id: 'emp-1',
        cardUid: 'RFID-88A1-4092',
        employeeCode: 'CTR-2041',
        fullName: 'Arjun Patel',
        contractorFirm: 'Shakti Electricals',
        department: 'Maintenance',
        assignedGate: 'Gate 2',
        cardStatus: 'Active',
        insidePremises: true,
        lastGate: 'Gate 2',
        lastScanAt: minsAgo(210),
      },
      {
        id: 'emp-2',
        cardUid: 'RFID-77C3-1180',
        employeeCode: 'EMP-1089',
        fullName: 'Neha Kulkarni',
        contractorFirm: 'Core Staff',
        department: 'Quality Assurance',
        assignedGate: 'Both',
        cardStatus: 'Active',
        insidePremises: true,
        lastGate: 'Gate 1',
        lastScanAt: minsAgo(175),
      },
      {
        id: 'emp-3',
        cardUid: 'RFID-52F9-3304',
        employeeCode: 'CTR-2098',
        fullName: 'Imran Khan',
        contractorFirm: 'SafeGuard Facility',
        department: 'Housekeeping',
        assignedGate: 'Gate 2',
        cardStatus: 'Active',
        insidePremises: false,
        lastGate: 'Gate 2',
        lastScanAt: minsAgo(480),
      },
      {
        id: 'emp-4',
        cardUid: 'RFID-19B4-9012',
        employeeCode: 'CTR-2110',
        fullName: 'Deepak Joshi',
        contractorFirm: 'Titan Rigging Co.',
        department: 'Heavy Fabrication',
        assignedGate: 'Gate 2',
        cardStatus: 'Suspended',
        insidePremises: false,
        lastGate: 'Gate 2',
        lastScanAt: minsAgo(1440),
      },
    ],
    gateEvents: [
      {
        id: 'evt-1',
        subjectName: 'Suresh Yadav',
        subjectType: 'Contractor',
        gate: 'Gate 2',
        direction: 'ENTRY',
        method: 'Face + Liveness',
        operatorRole: 'Gate 2 Safety Officer',
        timestamp: minsAgo(12),
      },
      {
        id: 'evt-2',
        subjectName: 'Meera Iyer',
        subjectType: 'Visitor',
        gate: 'Gate 1',
        direction: 'ENTRY',
        method: 'QR Badge',
        operatorRole: 'Gate 1 Security',
        timestamp: minsAgo(88),
      },
      {
        id: 'evt-3',
        subjectName: 'Rohan Deshmukh',
        subjectType: 'Contractor',
        gate: 'Gate 2',
        direction: 'ENTRY',
        method: 'Face + Liveness',
        operatorRole: 'Gate 2 Safety Officer',
        timestamp: minsAgo(145),
      },
      {
        id: 'evt-4',
        subjectName: 'Neha Kulkarni',
        subjectType: 'Card Employee',
        gate: 'Gate 1',
        direction: 'ENTRY',
        method: 'RFID/NFC',
        operatorRole: 'Auto Turnstile',
        timestamp: minsAgo(175),
      },
      {
        id: 'evt-5',
        subjectName: 'Kabir Malhotra',
        subjectType: 'Vendor',
        gate: 'Gate 1',
        direction: 'EXIT',
        method: 'QR Badge',
        operatorRole: 'Gate 1 Security',
        timestamp: minsAgo(190),
      },
    ],
    canteenFeedback: [
      {
        id: 'fb-201',
        ticketNo: 'CK-904',
        canteen: 'Canteen B',
        employeeId: 'CTR-2041',
        employeeName: 'Arjun Patel',
        authMethod: 'RFID Tap',
        rating: 2,
        sentiment: 'Needs Work',
        category: 'Service Speed',
        comment: 'Lunch counter 2 queue took 25 minutes during 1:00 PM shift change.',
        status: 'In Progress',
        assignedTo: 'Sandeep Rao (Canteen B Lead)',
        resolutionNote: 'Opening second express thali counter from tomorrow shift.',
        createdAt: minsAgo(130),
        updatedAt: minsAgo(45),
      },
      {
        id: 'fb-202',
        ticketNo: 'CK-905',
        canteen: 'Canteen A',
        employeeId: 'EMP-1089',
        employeeName: 'Neha Kulkarni',
        authMethod: 'QR Badge',
        rating: 5,
        sentiment: 'Loved It',
        category: 'Food Quality',
        comment: 'Millet khichdi and fresh salad bar today were great!',
        status: 'Resolved',
        assignedTo: 'Kavita Iyer (Executive Chef)',
        resolutionNote: 'Shared positive appreciation with morning kitchen team.',
        createdAt: minsAgo(95),
        updatedAt: minsAgo(60),
      },
      {
        id: 'fb-203',
        ticketNo: 'CK-906',
        canteen: 'Canteen B',
        employeeId: 'EMP-1402',
        employeeName: 'Pooja Verma',
        authMethod: 'Employee ID',
        rating: 1,
        sentiment: 'Poor',
        category: 'Hygiene',
        comment: 'Handwash dispenser near south exit is empty and floor needs mopping.',
        status: 'New',
        assignedTo: 'Facility Hygiene Desk',
        createdAt: minsAgo(18),
        updatedAt: minsAgo(18),
      },
      {
        id: 'fb-204',
        ticketNo: 'CK-907',
        canteen: 'Canteen A',
        employeeId: 'ANON',
        employeeName: 'Anonymous Employee',
        authMethod: 'Anonymous',
        rating: 4,
        sentiment: 'Good',
        category: 'Suggestion',
        comment: 'Please add sugar-free masala chai option at the evening kiosk.',
        status: 'Acknowledged',
        assignedTo: 'Procurement & Beverage Team',
        resolutionNote: 'Evaluating stevia/unsweetened dispenser vendor.',
        createdAt: minsAgo(52),
        updatedAt: minsAgo(24),
      },
    ],
  };
}

async function readStateFromD1(db) {
  const [visitorsRes, empRes, eventsRes, feedbackRes] = await Promise.all([
    db.prepare('SELECT * FROM visitors ORDER BY check_in_at DESC').all(),
    db.prepare('SELECT * FROM card_employees').all(),
    db.prepare('SELECT * FROM gate_events ORDER BY timestamp DESC LIMIT 50').all(),
    db.prepare('SELECT * FROM canteen_feedback ORDER BY created_at DESC').all(),
  ]);

  return {
    visitors: visitorsRes.results.map((r) => ({
      id: String(r.id),
      passCode: String(r.pass_code),
      fullName: String(r.full_name),
      phone: String(r.phone),
      company: String(r.company),
      visitorType: r.visitor_type,
      hostName: String(r.host_name),
      purpose: String(r.purpose),
      gate: r.gate,
      status: r.status,
      safetyCleared: Boolean(r.safety_cleared),
      ppeVerified: Boolean(r.ppe_verified),
      livenessScore: Number(r.liveness_score),
      photoData: r.photo_data ? String(r.photo_data) : undefined,
      checkInAt: String(r.check_in_at),
      checkOutAt: r.check_out_at ? String(r.check_out_at) : undefined,
    })),
    cardEmployees: empRes.results.map((r) => ({
      id: String(r.id),
      cardUid: String(r.card_uid),
      employeeCode: String(r.employee_code),
      fullName: String(r.full_name),
      contractorFirm: String(r.contractor_firm),
      department: String(r.department),
      assignedGate: r.assigned_gate,
      cardStatus: r.card_status,
      insidePremises: Boolean(r.inside_premises),
      lastGate: r.last_gate ? String(r.last_gate) : undefined,
      lastScanAt: r.last_scan_at ? String(r.last_scan_at) : undefined,
    })),
    gateEvents: eventsRes.results.map((r) => ({
      id: String(r.id),
      subjectName: String(r.subject_name),
      subjectType: String(r.subject_type),
      gate: r.gate,
      direction: r.direction,
      method: r.method,
      operatorRole: String(r.operator_role),
      timestamp: String(r.timestamp),
    })),
    canteenFeedback: feedbackRes.results.map((r) => ({
      id: String(r.id),
      ticketNo: String(r.ticket_no),
      canteen: r.canteen,
      employeeId: String(r.employee_id),
      employeeName: String(r.employee_name),
      authMethod: r.auth_method,
      rating: Number(r.rating),
      sentiment: r.sentiment,
      category: r.category,
      comment: String(r.comment),
      signatureData: r.signature_data ? String(r.signature_data) : undefined,
      photoData: r.photo_data ? String(r.photo_data) : undefined,
      status: r.status,
      assignedTo: String(r.assigned_to),
      resolutionNote: r.resolution_note ? String(r.resolution_note) : undefined,
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    })),
  };
}

async function writeStateToD1(db, state) {
  const stmts = [
    db.prepare('DELETE FROM visitors'),
    db.prepare('DELETE FROM card_employees'),
    db.prepare('DELETE FROM gate_events'),
    db.prepare('DELETE FROM canteen_feedback'),
    ...(state.visitors || []).map((v) =>
      db
        .prepare(
          `INSERT INTO visitors (id, pass_code, full_name, phone, company, visitor_type, host_name, purpose, gate, status, safety_cleared, ppe_verified, liveness_score, photo_data, check_in_at, check_out_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          v.id,
          v.passCode,
          v.fullName,
          v.phone || '',
          v.company,
          v.visitorType,
          v.hostName || '',
          v.purpose || '',
          v.gate,
          v.status,
          v.safetyCleared ? 1 : 0,
          v.ppeVerified ? 1 : 0,
          Number(v.livenessScore || 97),
          v.photoData || null,
          v.checkInAt,
          v.checkOutAt || null
        )
    ),
    ...(state.cardEmployees || []).map((e) =>
      db
        .prepare(
          `INSERT INTO card_employees (id, card_uid, employee_code, full_name, contractor_firm, department, assigned_gate, card_status, inside_premises, last_gate, last_scan_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          e.id,
          e.cardUid,
          e.employeeCode,
          e.fullName,
          e.contractorFirm,
          e.department,
          e.assignedGate,
          e.cardStatus,
          e.insidePremises ? 1 : 0,
          e.lastGate || null,
          e.lastScanAt || null
        )
    ),
    ...(state.gateEvents || []).slice(0, 50).map((g) =>
      db
        .prepare(
          `INSERT INTO gate_events (id, subject_name, subject_type, gate, direction, method, operator_role, timestamp)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          g.id,
          g.subjectName,
          g.subjectType,
          g.gate,
          g.direction,
          g.method,
          g.operatorRole,
          g.timestamp
        )
    ),
    ...(state.canteenFeedback || []).map((f) =>
      db
        .prepare(
          `INSERT INTO canteen_feedback (id, ticket_no, canteen, employee_id, employee_name, auth_method, rating, sentiment, category, comment, signature_data, photo_data, status, assigned_to, resolution_note, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          f.id,
          f.ticketNo,
          f.canteen,
          f.employeeId,
          f.employeeName,
          f.authMethod,
          Number(f.rating),
          f.sentiment,
          f.category,
          f.comment,
          f.signatureData || null,
          f.photoData || null,
          f.status,
          f.assignedTo,
          f.resolutionNote || null,
          f.createdAt,
          f.updatedAt
        )
    ),
  ];

  await db.batch(stmts);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    console.log(
      JSON.stringify({
        message: 'request',
        method: request.method,
        path: pathname,
      })
    );

    try {
      if (pathname === '/styles.css') {
        return new Response(CSS_TEXT, {
          headers: {
            'Content-Type': 'text/css; charset=utf-8',
            'Cache-Control': 'no-cache',
          },
        });
      }

      if (pathname === '/app.js') {
        return new Response(CLIENT_JS, {
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-cache',
          },
        });
      }

      if (pathname === '/api/health') {
        return json({ ok: true, dbBound: Boolean(env.DB) });
      }

      if (pathname === '/api/state' && request.method === 'GET') {
        if (!env.DB) return json({ mode: 'local-demo' });
        const state = await readStateFromD1(env.DB);
        return json({ mode: 'edge-d1', state });
      }

      if (pathname === '/api/state' && request.method === 'PUT') {
        if (!env.DB) return json({ mode: 'local-demo', saved: false });
        const body = await request.json();
        await writeStateToD1(env.DB, body);
        return json({ mode: 'edge-d1', saved: true });
      }

      if (pathname === '/api/reset' && request.method === 'POST') {
        const seed = buildSeedRows();
        if (env.DB) {
          await writeStateToD1(env.DB, seed);
          return json({ mode: 'edge-d1', state: seed });
        }
        return json({ mode: 'local-demo', state: seed });
      }

      return new Response(HTML_DOC, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'Content-Security-Policy':
            "frame-ancestors 'self' https://www.psdigilabs.in https://psdigilabs.in",
        },
      });
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'worker_error',
          path: pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return json({ error: 'Internal server error' }, 500);
    }
  },
};
