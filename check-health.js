const http = require('http');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/health',
    method: 'GET',
    timeout: 5000
};

console.log('🔄 Checking API Gateway health on port 3000...');

const req = http.request(options, (res) => {
    console.log(`✅ Status Code: ${res.statusCode}`);

    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        try {
            const json = JSON.parse(data);
            console.log('📦 Response:', JSON.stringify(json, null, 2));
            if (res.statusCode === 200) {
                console.log('\n✨ API Gateway is RUNNING!');
            } else {
                console.log('\n⚠️ API Gateway responded with error status.');
            }
        } catch (e) {
            console.log('📄 Response (Raw):', data);
        }
    });
});

req.on('error', (error) => {
    console.error(`❌ Connection Error: ${error.message}`);
    console.log('💡 Tip: Ensure "npm start" is running in a separate terminal.');
});

req.on('timeout', () => {
    req.destroy();
    console.error('❌ Request timed out');
});

req.end();
