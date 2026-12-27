import assert from 'node:assert/strict';

const baseUrl = process.env.API_URL ?? 'http://localhost:3001';

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options?.headers },
  });
  return { status: response.status, body: await response.json() };
}

const catalog = await request('/api/products');
assert.equal(catalog.status, 200);
assert.ok(catalog.body.length >= 2, 'Katalog membutuhkan dua produk untuk smoke test.');
const [first, second] = catalog.body;

const invalid = await request('/api/orders', {
  method: 'POST',
  body: JSON.stringify({ name: 'Demo', email: 'invalid', items: [{ productId: first.id, quantity: 1 }] }),
});
assert.equal(invalid.status, 400);

const created = await request('/api/orders', {
  method: 'POST',
  body: JSON.stringify({
    name: 'Pelanggan Demo',
    email: 'demo@example.com',
    items: [
      { productId: first.id, quantity: 2, price: 1 },
      { productId: second.id, quantity: 1, price: 1 },
    ],
  }),
});
assert.equal(created.status, 201);
assert.equal(created.body.status, 'pending');
assert.equal(created.body.fulfillmentStatus, 'awaiting_payment');
assert.equal(created.body.items.length, 2);
assert.equal(created.body.totalAmount, first.price * 2 + second.price);
assert.equal(created.body.history[0].status, 'awaiting_payment');

const read = await request(`/api/orders/${created.body.id}`);
assert.equal(read.status, 200);
assert.equal(read.body.totalAmount, created.body.totalAmount);
assert.equal(read.body.history.length, 1);

console.log(`Smoke test pesanan lulus: #${created.body.id}, total Rp${read.body.totalAmount}.`);
console.log('Pembayaran Midtrans tidak dijalankan oleh smoke test; uji dengan kredensial Sandbox dan URL notifikasi publik.');
