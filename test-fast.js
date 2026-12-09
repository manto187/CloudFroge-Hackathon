const http = require('http');
const app = require('./src/app');

let tests = [];
let passCount = 0;
let failCount = 0;

const test = (name, fn) => tests.push({ name, fn });
const assert = (condition, message) => {
  if (!condition) throw new Error(message || 'Assertion failed');
};

const makeRequest = (method, path, body = null) => {
  return new Promise((resolve) => {
    const url = new URL('http://localhost:5005' + path);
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

// Quick tests
test('Health check', async () => {
  const res = await makeRequest('GET', '/api/health');
  assert(res.status === 200, `Health check failed: ${res.status}`);
});

test('Validation - missing fields returns 400', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test'
  });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

test('Validation - invalid type returns 400', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'INVALID',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: new Date()
  });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

test('Validation - invalid date returns 400', async () => {
  const res = await makeRequest('POST', '/api/reports', {
    type: 'LOST',
    title: 'Test',
    description: 'Test',
    category: 'Test',
    occurredAt: 'not-a-date'
  });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

test('404 handler works', async () => {
  const res = await makeRequest('GET', '/api/nonexistent');
  assert(res.status === 404, `Expected 404, got ${res.status}`);
});

const server = http.createServer(app);
server.listen(5005, async () => {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║                 TRACKIFY FAST TEST SUITE                        ║');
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
