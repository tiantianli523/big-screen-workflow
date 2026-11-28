import { createServer } from 'node:http';

export function createFixtureServer() {
  return createServer((request, response) => {
    response.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:8080');
    response.setHeader('content-type', 'application/json');
    const url = new URL(request.url || '/', 'http://127.0.0.1');
    if (url.pathname === '/api/summary') response.end(JSON.stringify({ total_sales: 256800, order_count: 652, updated_at: '2026-11-21T12:00:00+08:00' }));
    else if (url.pathname === '/api/trend') response.end(JSON.stringify({ points: [{ day: '11-15', sales: 240 }, { day: '11-16', sales: 320 }, { day: '11-17', sales: 280 }, { day: '11-18', sales: 440 }, { day: '11-19', sales: 380 }, { day: '11-20', sales: 520 }, { day: '11-21', sales: 620 }] }));
    else { response.statusCode = 404; response.end(JSON.stringify({ message: 'not found' })); }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createFixtureServer().listen(3100, '127.0.0.1', () => console.log('HTTP fixture listening on 127.0.0.1:3100'));
}
