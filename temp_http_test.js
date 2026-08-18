const http = require('http');

const test = (port, path, method='GET', body=null, headers={}) => {
  return new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost',
      port,
      path,
      method,
      headers: {
        ...headers,
        ...(data ? {'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data)} : {}),
      },
    };
    const req = http.request(opts, (res) => {
      let raw = '';
      res.on('data', (chunk) => raw += chunk);
      res.on('end', () => {
        resolve({port, statusCode: res.statusCode, headers: res.headers, body: raw});
      });
    });
    req.on('error', (err) => resolve({port, error: err.message}));
    if (data) req.write(data);
    req.end();
  });
};

(async () => {
  const tests = [
    {port:5000,path:'/api/health'},
    {port:5000,path:'/api/auth/register',method:'POST',body:{fullName:'Node Test',email:'node_test_user@example.com',password:'Password123',mobileNumber:'9999999995',rollNumber:'E2E010',college:'E2E College',branch:'CSE',year:'1'}},
    {port:5174,path:'/api/health'},
    {port:5174,path:'/api/auth/register',method:'POST',body:{fullName:'Node Proxy Test',email:'node_proxy_test_user@example.com',password:'Password123',mobileNumber:'9999999996',rollNumber:'E2E011',college:'E2E College',branch:'CSE',year:'1'}},
  ];

  for (const t of tests) {
    const result = await test(t.port, t.path, t.method, t.body);
    console.log('---');
    console.log(`port=${result.port} status=${result.statusCode||'ERR'} error=${result.error||''}`);
    console.log('headers', JSON.stringify(result.headers,null,2));
    console.log('body', result.body.slice(0,500));
  }
})();
