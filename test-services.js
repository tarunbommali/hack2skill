/**
 * Simple test script to validate services are working
 */

const axios = require('axios');

async function testServices() {
  console.log('🧪 Testing Multilingual Mandi AI Platform Services...\n');

  const services = [
    { name: 'API Gateway', url: 'http://localhost:3000/health', port: 3000 },
    { name: 'Price Intelligence', url: 'http://localhost:3001/api/v1/health', port: 3001 },
    { name: 'User Management', url: 'http://localhost:3002/health', port: 3002 },
    { name: 'Language Processing', url: 'http://localhost:3003/api/v1/health', port: 3003 }
  ];

  for (const service of services) {
    try {
      console.log(`Testing ${service.name}...`);
      const response = await axios.get(service.url, { timeout: 5000 });
      
      if (response.status === 200) {
        console.log(`✅ ${service.name} is healthy`);
        console.log(`   Response: ${JSON.stringify(response.data, null, 2)}\n`);
      } else {
        console.log(`❌ ${service.name} returned status ${response.status}\n`);
      }
    } catch (error) {
      if (error.code === 'ECONNREFUSED') {
        console.log(`⚠️  ${service.name} is not running (port ${service.port})`);
        console.log(`   Start with: cd services/${service.name.toLowerCase().replace(' ', '-')} && npm run dev\n`);
      } else {
        console.log(`❌ ${service.name} error: ${error.message}\n`);
      }
    }
  }

  // Test API endpoints
  console.log('🔍 Testing API Endpoints...\n');

  // Test Price Intelligence
  try {
    console.log('Testing Price Intelligence - Get Rice Prices...');
    const priceResponse = await axios.get('http://localhost:3001/api/v1/prices/Rice', {
      timeout: 10000
    });
    console.log(`✅ Price API Response: ${JSON.stringify(priceResponse.data, null, 2)}\n`);
  } catch (error) {
    console.log(`⚠️  Price API: ${error.message}\n`);
  }

  // Test User Management - Send OTP
  try {
    console.log('Testing User Management - Send OTP...');
    const otpResponse = await axios.post('http://localhost:3002/api/v1/auth/send-otp', {
      phoneNumber: '+919876543210',
      purpose: 'login'
    }, { timeout: 10000 });
    console.log(`✅ OTP API Response: ${JSON.stringify(otpResponse.data, null, 2)}\n`);
  } catch (error) {
    console.log(`⚠️  OTP API: ${error.message}\n`);
  }

  // Test Language Processing - Get Languages
  try {
    console.log('Testing Language Processing - Get Supported Languages...');
    const langResponse = await axios.get('http://localhost:3003/api/v1/languages', {
      timeout: 5000
    });
    console.log(`✅ Language API Response: ${JSON.stringify(langResponse.data, null, 2)}\n`);
  } catch (error) {
    console.log(`⚠️  Language API: ${error.message}\n`);
  }

  console.log('🏁 Service testing completed!');
  console.log('\n📋 Next Steps:');
  console.log('1. Start any services that are not running');
  console.log('2. Check logs for any errors');
  console.log('3. Test with real data once services are up');
}

// Run the tests
testServices().catch(console.error);