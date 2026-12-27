import assert from 'node:assert/strict';

const base = process.env.API_BASE_URL ?? 'http://localhost:3001';
const key = process.env.INTERNAL_API_KEY ?? 'daily-bread-local-internal-key-change-me';
const username = process.env.ADMIN_USERNAME ?? 'admin';
const password = process.env.ADMIN_PASSWORD ?? 'daily-bread-local-admin';
const endpoint = `${base}/api/internal/products/import`;
const payload = { sourceFile: 'smoke-test.xlsx', products: [{ sku: 'BR001', name: 'Butter Croissant', price: 15000, isActive: true }] };

const unauthorized = await fetch(`${base}/api/admin/overview`);
assert.equal(unauthorized.status, 401);
const badKey = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-api-key': 'wrong' }, body: JSON.stringify(payload) });
assert.equal(badKey.status, 401);
const badRow = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-api-key': key }, body: JSON.stringify({ products: [{ ...payload.products[0], price: '' }] }) });
assert.equal(badRow.status, 400);
const imported = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-api-key': key }, body: JSON.stringify(payload) });
if (imported.status !== 200) throw new Error(`Import failed: ${imported.status} ${await imported.text()}`);
const result = await imported.json();
assert.equal(result.importedCount, 1);

const login = await fetch(`${base}/api/admin/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username, password }) });
assert.equal(login.status, 200);
const cookie = login.headers.get('set-cookie')?.split(';')[0];
assert.ok(cookie);
const headers = { cookie };
const overview = await fetch(`${base}/api/admin/overview`, { headers });
assert.equal(overview.status, 200);
const summary = await overview.json();
assert.equal(summary.lastSync.importedCount, 1);
assert.ok(summary.orderCount >= 0);
const products = await fetch(`${base}/api/admin/products`, { headers });
assert.equal(products.status, 200);
assert.ok((await products.json()).some((product) => product.sku === 'BR001'));
const orders = await fetch(`${base}/api/admin/orders`, { headers });
assert.equal(orders.status, 200);
console.log(`Admin/import smoke OK: ${summary.productCount} products, ${summary.orderCount} orders, import ${result.importId}`);
