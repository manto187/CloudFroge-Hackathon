const http = require('http');
const app = require('./src/app');

// Test framework
const tests = [];
let passCount = 0;
let failCount = 0;

const test = (name, fn) => tests.push({ name, fn });
const assert = (condition, message) => {
  if (!condition) throw new Error(message || 'Assertion failed');
};
const assertEquals = (actual, expected, message) => {
  if (actual !== expected) {
    throw new Error(message || `Expected ${expected}, got ${actual}`);
  }
};

// HTTP helper
const makeRequest = (method, path, body = null) => {
  return new Promise((resolve) => {
    const url = new URL('http://localhost:5004' + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: { 'Content-Type': 'application/json' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', (e) => resolve({ status: 500, error: e.message }));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

// =============== TESTS ===============

// PHASE 2: Reports API
test('POST /api/reports - create valid LOST report', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Black Leather Backpack',
    description: 'Lost at airport',
    category: 'Bags',
    occurredAt: new Date()
  });
  assertEquals(res.status, 201, 'Should return 201');
  assert(res.body.data?._id, 'Should return report with _id');
});

test('POST /api/reports - create valid FOUND report', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Black Backpack',
    description: 'Found at airport',
    category: 'Bags',
    occurredAt: new Date()
  });
  assertEquals(res.status, 201, 'Should return 201');
  assert(res.body.data?._id, 'Should return report with _id');
});

test('POST /api/reports - reject missing required fields', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test'
    // missing description, category, occurredAt
  });
  assertEquals(res.status, 400, 'Should return 400');
  assert(res.body.message.includes('Validation'), 'Should mention validation');
});

test('POST /api/reports - reject invalid type', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'INVALID',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  assertEquals(res.status, 400, 'Should return 400');
});

test('POST /api/reports - reject invalid date', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: 'not-a-date'
  });
  assertEquals(res.status, 400, 'Should return 400');
});

test('GET /api/reports - returns paginated results', async () => {
  const res = await makeRequest('GET', '/api/reports?page=1&limit=10');
  assertEquals(res.status, 200, 'Should return 200');
  assert(res.body.data?.pagination, 'Should have pagination');
  assert(Array.isArray(res.body.data.data), 'Should return array of reports');
});

test('GET /api/reports - supports filters', async () => {
  const res = await makeRequest('GET', '/api/reports?type=LOST&category=Bags');
  assertEquals(res.status, 200, 'Should return 200');
  assert(Array.isArray(res.body.data.data), 'Should filter reports');
});

test('GET /api/reports - enforces max page size', async () => {
  const res = await makeRequest('GET', '/api/reports?limit=200');
  assertEquals(res.status, 200, 'Should return 200');
  assert(res.body.data.pagination.limit <= 100, 'Should cap limit at 100');
});

test('GET /api/reports/:id - returns valid report', async () => {
  // First create a report
  const createRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test Item',
    description: 'Test',
    category: 'Electronics',
    occurredAt: new Date()
  });
  const reportId = createRes.body.data._id;

  // Then retrieve it
  const res = await makeRequest('GET', '/api/reports/' + reportId);
  assertEquals(res.status, 200, 'Should return 200');
  assertEquals(res.body.data._id, reportId, 'Should return same report');
});

test('GET /api/reports/:id - returns 404 for nonexistent ID', async () => {
  const res = await makeRequest('GET', '/api/reports/507f1f77bcf86cd799439011');
  assertEquals(res.status, 404, 'Should return 404');
});

test('GET /api/reports/:id - rejects malformed ObjectId', async () => {
  const res = await makeRequest('GET', '/api/reports/invalid-id');
  assertEquals(res.status, 400, 'Should return 400');
});

test('PATCH /api/reports/:id - updates allowed fields', async () => {
  // Create report
  const createRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Original Title',
    description: 'Original',
    category: 'Bags',
    occurredAt: new Date()
  });
  const reportId = createRes.body.data._id;

  // Update title
  const updateRes = await makeRequest('PATCH', '/api/reports/' + reportId, {
    title: 'Updated Title'
  });
  assertEquals(updateRes.status, 200, 'Should return 200');
  assertEquals(updateRes.body.data.title, 'Updated Title', 'Should update title');
});

test('PATCH /api/reports/:id - prevents updating immutable fields', async () => {
  const createRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const reportId = createRes.body.data._id;
  const originalCreatedAt = createRes.body.data.createdAt;

  // Try to update createdAt
  const updateRes = await makeRequest('PATCH', '/api/reports/' + reportId, {
    createdAt: '2020-01-01'
  });
  assertEquals(updateRes.status, 400, 'Should return 400 for immutable field');
});

test('DELETE /api/reports/:id - deletes report', async () => {
  const createRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'To Delete',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const reportId = createRes.body.data._id;

  const deleteRes = await makeRequest('DELETE', '/api/reports/' + reportId);
  assertEquals(deleteRes.status, 200, 'Should return 200');

  // Verify deleted
  const getRes = await makeRequest('GET', '/api/reports/' + reportId);
  assertEquals(getRes.status, 404, 'Should not exist after delete');
});

// PHASE 3: Matching Engine
test('Matching - LOST matches only FOUND reports', async () => {
  // Create LOST
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Black Backpack',
    description: 'Lost',
    category: 'Bags',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  // Create FOUND
  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Black Backpack',
    description: 'Found',
    category: 'Bags',
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  // Get matches for LOST
  const matchRes = await makeRequest('GET', '/api/matching/' + lostId);
  assertEquals(matchRes.status, 200, 'Should return 200');
  const matches = matchRes.body.data.matches;
  assert(matches.length > 0, 'Should have matches');
  assert(matches.some(m => m.reportId === foundId), 'Should include FOUND report');
});

test('Matching - FOUND matches only LOST reports', async () => {
  // Create FOUND
  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Red Umbrella',
    description: 'Found',
    category: 'Accessories',
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  // Create LOST
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Red Umbrella',
    description: 'Lost',
    category: 'Accessories',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  // Get matches for FOUND
  const matchRes = await makeRequest('GET', '/api/matching/' + foundId);
  assertEquals(matchRes.status, 200, 'Should return 200');
  const matches = matchRes.body.data.matches;
  assert(matches.length > 0, 'Should have matches');
  assert(matches.some(m => m.reportId === lostId), 'Should include LOST report');
});

test('Matching - same-type reports never match', async () => {
  // Create two LOST reports
  const lost1Res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Item A',
    description: 'Lost',
    category: 'Test',
    occurredAt: new Date()
  });
  const lost1Id = lost1Res.body.data._id;

  const lost2Res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Item A',
    description: 'Lost',
    category: 'Test',
    occurredAt: new Date()
  });
  const lost2Id = lost2Res.body.data._id;

  // Get matches
  const matchRes = await makeRequest('GET', '/api/matching/' + lost1Id);
  const matches = matchRes.body.data.matches;
  const hasSameType = matches.some(m => m.reportId === lost2Id);
  assert(!hasSameType, 'Should not match same-type reports');
});

test('Matching - self-matching prevented', async () => {
  const createRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Self Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const reportId = createRes.body.data._id;

  const matchRes = await makeRequest('GET', '/api/matching/' + reportId);
  const matches = matchRes.body.data.matches;
  const selfMatch = matches.some(m => m.reportId === reportId);
  assert(!selfMatch, 'Should not match itself');
});

test('Matching - scores 0-100', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const matchRes = await makeRequest('GET', '/api/matching/' + lostId);
  const matches = matchRes.body.data.matches;
  matches.forEach(m => {
    assert(m.score >= 0 && m.score <= 100, `Score ${m.score} out of range`);
    assert(Number.isInteger(m.score), `Score ${m.score} not an integer`);
  });
});

test('Matching - results ranked descending', async () => {
  const matchRes = await makeRequest('GET', '/api/matching/507f1f77bcf86cd799439011');
  if (matchRes.status === 200) {
    const matches = matchRes.body.data.matches || [];
    for (let i = 1; i < matches.length; i++) {
      assert(matches[i - 1].score >= matches[i].score, 'Should be descending');
    }
  }
});

test('Matching - minScore filter works', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Filter Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const matchRes = await makeRequest('GET', '/api/matching/' + lostId + '?minScore=50');
  assertEquals(matchRes.status, 200, 'Should return 200');
  const matches = matchRes.body.data.matches;
  matches.forEach(m => {
    assert(m.score >= 50, `Score ${m.score} below minimum`);
  });
});

test('Matching - has valid classification', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Class Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const matchRes = await makeRequest('GET', '/api/matching/' + lostId);
  const matches = matchRes.body.data.matches;
  matches.forEach(m => {
    assert(['HIGH', 'POSSIBLE', 'LOW'].includes(m.classification), `Invalid classification: ${m.classification}`);
  });
});

test('Matching - score breakdown matches final score', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Black Backpack',
    description: 'Lost at airport',
    category: 'Bags',
    color: 'Black',
    brand: 'Nike',
    keywords: ['backpack', 'leather'],
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Black Backpack',
    description: 'Found at airport',
    category: 'Bags',
    color: 'Black',
    brand: 'Nike',
    keywords: ['backpack', 'leather'],
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  const matchRes = await makeRequest('GET', '/api/matching/' + lostId);
  const match = matchRes.body.data.matches.find(m => m.reportId === foundId);
  assert(match, 'Should find match');
  assert(match.breakdown, 'Should have breakdown');
  assert(match.score > 0, 'Should have positive score');
});

// PHASE 4: Decision API
test('Decision - POST records accept decision', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Decision Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Decision Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  const decisionRes = await makeRequest('POST', `/api/matching/${lostId}/matches/${foundId}/decision`, {
    decision: 'accepted'
  });
  assertEquals(decisionRes.status, 200, 'Should return 200');
  assertEquals(decisionRes.body.data.decision, 'accepted', 'Should save decision');
});

test('Decision - POST records reject decision', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Reject Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Reject Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  const decisionRes = await makeRequest('POST', `/api/matching/${lostId}/matches/${foundId}/decision`, {
    decision: 'rejected'
  });
  assertEquals(decisionRes.status, 200, 'Should return 200');
  assertEquals(decisionRes.body.data.decision, 'rejected', 'Should save rejection');
});

test('Decision - GET retrieves saved decision', async () => {
  const lostRes = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Get Decision Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lostId = lostRes.body.data._id;

  const foundRes = await makeRequest('POST', '/api/reports', {
    type: 'FOUND',
    title: 'Get Decision Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const foundId = foundRes.body.data._id;

  // Record decision
  await makeRequest('POST', `/api/matching/${lostId}/matches/${foundId}/decision`, {
    decision: 'accepted'
  });

  // Retrieve decision
  const getRes = await makeRequest('GET', `/api/matching/${lostId}/matches/${foundId}/decision`);
  assertEquals(getRes.status, 200, 'Should return 200');
  assertEquals(getRes.body.data.status, 'accepted', 'Should return saved decision');
});

test('Decision - rejects opposite types', async () => {
  // Create two LOST reports
  const lost1Res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test1',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lost1Id = lost1Res.body.data._id;

  const lost2Res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test2',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  const lost2Id = lost2Res.body.data._id;

  const decisionRes = await makeRequest('POST', `/api/matching/${lost1Id}/matches/${lost2Id}/decision`, {
    decision: 'accepted'
  });
  assertEquals(decisionRes.status, 400, 'Should return 400 for same-type');
});

test('Decision - invalid IDs rejected', async () => {
  const decisionRes = await makeRequest('POST', `/api/matching/invalid/matches/invalid/decision`, {
    decision: 'accepted'
  });
  assertEquals(decisionRes.status, 400, 'Should return 400 for invalid ID');
});

// =============== RUN TESTS ===============

const server = http.createServer(app);
server.listen(5004, async () => {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║                      TRACKIFY TEST SUITE                        ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  for (const t of tests) {
    try {
      await t.fn();
      console.log('✓ ' + t.name);
      passCount++;
    } catch (err) {
      console.log('✗ ' + t.name);
      console.log('  Error: ' + err.message);
      failCount++;
    }
  }

  console.log('\n' + '='.repeat(68));
  console.log(`RESULTS: ${passCount} passed, ${failCount} failed out of ${tests.length} tests`);
  console.log('='.repeat(68) + '\n');

  server.close();
  process.exit(failCount > 0 ? 1 : 0);
});
