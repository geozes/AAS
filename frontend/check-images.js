const http = require('http');
const fs = require('fs');

// 1. Get the HTML to find the JS bundle URL
http.get('http://localhost:5173/', (res) => {
  let html = '';
  res.on('data', (c) => html += c);
  res.on('end', () => {
    const match = html.match(/src="([^"]+\.js)"/);
    if (!match) {
      console.log('No JS bundle found in HTML');
      process.exit(1);
    }
    const jsUrl = match[1];
    console.log('JS bundle URL:', jsUrl);

    // 2. Fetch the JS bundle and look for landing image references
    http.get('http://localhost:5173' + jsUrl, (res2) => {
      let js = '';
      res2.on('data', (c) => js += c);
      res2.on('end', () => {
        const refs = ['landing-hero', 'landing-about', 'landing-how', 'landing-contact', 'landing-og'];
        refs.forEach(r => {
          const found = js.includes(r);
          console.log(r + ':', found ? 'FOUND in bundle' : 'NOT in bundle');
        });
        // Also check if the glob result structure is visible
        const globIdx = js.indexOf('landing-');
        if (globIdx >= 0) {
          const snippet = js.substring(globIdx - 20, globIdx + 100);
          console.log('Bundle snippet around "landing-":', snippet.replace(/\s+/g, ' ').substring(0, 200));
        }
      });
    }).on('error', (e) => console.log('JS fetch error:', e.message));
  });
}).on('error', (e) => console.log('HTML fetch error:', e.message));
