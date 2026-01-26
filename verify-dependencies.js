const { createClient } = require('redis');
const { MongoClient } = require('mongodb');

async function verifyRedis() {
  console.log('🔍 Testing Redis connection...');
  
  let client;
  try {
    // Fix: Use correct Redis v4+ configuration format
    const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10) || 6379;
    const redisHost = process.env.REDIS_HOST || 'localhost';
    
    // Validate port range
    if (redisPort < 1 || redisPort > 65535) {
      throw new Error(`Invalid Redis port: ${redisPort}`);
    }
    
    client = createClient({
      socket: {
        host: redisHost,
        port: redisPort,
        connectTimeout: 5000, // 5 second timeout
        lazyConnect: true
      },
      // Add password if provided
      ...(process.env.REDIS_PASSWORD && { password: process.env.REDIS_PASSWORD })
    });
    
    client.on('error', (err) => {
      console.log('❌ Redis connection error:', err.message);
    });
    
    // Add connection timeout
    const connectPromise = client.connect();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Connection timeout')), 5000)
    );
    
    await Promise.race([connectPromise, timeoutPromise]);
    
    // Test basic operations with shorter test key
    const testKey = `test:${Date.now()}`;
    await client.set(testKey, 'success', { EX: 10 }); // Auto-expire in 10 seconds
    const result = await client.get(testKey);
    
    if (result === 'success') {
      console.log('✅ Redis: Connection successful');
      console.log('✅ Redis: Read/Write operations working');
    } else {
      console.log('❌ Redis: Read/Write test failed');
    }
    
    await client.del(testKey);
    
  } catch (error) {
    console.log('❌ Redis: Connection failed -', error.message);
    console.log('💡 Make sure Redis is running: redis-server');
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 Redis might not be installed. Install with: npm install -g redis-server');
    }
  } finally {
    if (client && client.isOpen) {
      await client.disconnect();
    }
  }
}

async function verifyMongoDB() {
  console.log('\n🔍 Testing MongoDB connection...');
  
  let client;
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mandi-platform';
    
    // Basic URI validation
    if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
      throw new Error('Invalid MongoDB URI format');
    }
    
    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
      connectTimeoutMS: 5000,
      maxPoolSize: 1 // Limit connections for testing
    });
    
    await client.connect();
    console.log('✅ MongoDB: Connection successful');
    
    // Test basic operations with minimal impact
    const db = client.db();
    const adminDb = client.db().admin();
    
    // Just ping the database instead of inserting data
    const pingResult = await adminDb.ping();
    
    if (pingResult.ok === 1) {
      console.log('✅ MongoDB: Database operations working');
    } else {
      console.log('❌ MongoDB: Database ping failed');
    }
    
  } catch (error) {
    console.log('❌ MongoDB: Connection failed -', error.message);
    console.log('💡 Make sure MongoDB is running: mongod');
    if (error.message.includes('ECONNREFUSED')) {
      console.log('💡 MongoDB might not be installed. Install from: https://www.mongodb.com/try/download/community');
    }
  } finally {
    if (client) {
      await client.close();
    }
  }
}

async function checkPorts() {
  console.log('\n🔍 Checking required ports...');
  
  const net = require('net');
  
  const checkPort = (port, service) => {
    return new Promise((resolve) => {
      // Add input validation
      if (port < 1 || port > 65535) {
        console.log(`❌ Port ${port} (${service}): Invalid port number`);
        resolve(false);
        return;
      }
      
      const server = net.createServer();
      
      // Add timeout to prevent hanging
      const timeout = setTimeout(() => {
        server.close();
        console.log(`❌ Port ${port} (${service}): Check timeout`);
        resolve(false);
      }, 3000);
      
      server.listen(port, () => {
        clearTimeout(timeout);
        server.close(() => {
          console.log(`✅ Port ${port} (${service}): Available`);
          resolve(true);
        });
      });
      
      server.on('error', (err) => {
        clearTimeout(timeout);
        if (err.code === 'EADDRINUSE') {
          console.log(`❌ Port ${port} (${service}): Already in use`);
        } else {
          console.log(`❌ Port ${port} (${service}): ${err.message}`);
        }
        resolve(false);
      });
    });
  };
  
  const ports = [
    { port: 3000, service: 'API Gateway' },
    { port: 3001, service: 'Price Intelligence' },
    { port: 3002, service: 'User Management' },
    { port: 3003, service: 'Language Processing' },
    { port: 3004, service: 'Negotiation Coach' },
    { port: 3005, service: 'Alert Service' },
    { port: 6379, service: 'Redis' },
    { port: 27017, service: 'MongoDB' }
  ];
  
  // Check ports in parallel for better performance
  const results = await Promise.allSettled(
    ports.map(({ port, service }) => checkPort(port, service))
  );
  
  const availablePorts = results.filter(result => 
    result.status === 'fulfilled' && result.value === true
  ).length;
  
  console.log(`\n📊 Port Summary: ${availablePorts}/${ports.length} ports available`);
}

async function main() {
  console.log('🚀 Multilingual Mandi AI Platform - Dependency Verification\n');
  
  // Load environment variables if .env exists
  try {
    require('dotenv').config();
    console.log('✅ Environment variables loaded from .env');
  } catch (error) {
    console.log('💡 No .env file found, using default configuration');
  }
  
  // Run all checks with proper error handling
  try {
    await checkPorts();
    await Promise.allSettled([
      verifyRedis(),
      verifyMongoDB()
    ]);
    
    console.log('\n✨ Dependency verification completed!');
    console.log('\n📋 Next steps:');
    console.log('1. If Redis/MongoDB failed, install and start them');
    console.log('2. Create .env file with your configuration');
    console.log('3. Run: npm run build && npm start');
    console.log('4. Test services at http://localhost:3000/health');
    
  } catch (error) {
    console.error('\n💥 Verification failed:', error.message);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

main().catch((error) => {
  console.error('💥 Fatal error:', error.message);
  process.exit(1);
});