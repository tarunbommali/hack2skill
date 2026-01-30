const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'API Gateway', path: 'services/api-gateway', port: 3000, color: '\x1b[36m' },
  { name: 'Price Intelligence', path: 'services/price-intelligence', port: 3001, color: '\x1b[32m' },
  { name: 'User Management', path: 'services/user-management', port: 3002, color: '\x1b[33m' },
  { name: 'Language Processing', path: 'services/language-processing', port: 3003, color: '\x1b[35m' },
  { name: 'Negotiation Coach', path: 'services/negotiation-coach', port: 3004, color: '\x1b[34m' },
  { name: 'Alert Service', path: 'services/alert-service', port: 3005, color: '\x1b[31m' }
];

const reset = '\x1b[0m';
const processes = [];

function log(service, message, isError = false) {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = `${service.color}[${timestamp}] ${service.name}${reset}`;
  const output = isError ? console.error : console.log;
  output(`${prefix}: ${message}`);
}

function startService(service) {
  return new Promise((resolve, reject) => {
    log(service, 'Starting...');

    // Windows-compatible spawn configuration
    const isWindows = process.platform === 'win32';
    const shell = isWindows ? 'powershell.exe' : true;

    const child = spawn('npm', ['start'], {
      cwd: path.resolve(__dirname, service.path),
      stdio: 'pipe',
      shell: shell,
      env: { ...process.env, PORT: service.port },
      windowsHide: true
    });

    child.stdout.on('data', (data) => {
      const message = data.toString().trim();
      if (message) {
        log(service, message);
      }
    });

    child.stderr.on('data', (data) => {
      const message = data.toString().trim();
      if (message && !message.includes('ExperimentalWarning')) {
        log(service, message, true);
      }
    });

    child.on('close', (code) => {
      if (code !== 0) {
        log(service, `Exited with code ${code}`, true);
        reject(new Error(`${service.name} failed to start`));
      } else {
        log(service, 'Stopped');
        resolve();
      }
    });

    child.on('error', (error) => {
      log(service, `Failed to start: ${error.message}`, true);
      reject(error);
    });

    processes.push({ service, process: child });

    // Give service time to start
    setTimeout(() => {
      log(service, `Should be running on port ${service.port}`);
      resolve();
    }, 3000);
  });
}

async function startAllServices() {
  console.log('🚀 Starting Multilingual Mandi AI Platform Services\n');

  // Load environment variables
  try {
    require('dotenv').config();
    console.log('✅ Loaded environment variables from .env\n');
  } catch (error) {
    console.log('💡 No .env file found, using defaults\n');
  }

  console.log('📋 Service Overview:');
  services.forEach(service => {
    console.log(`${service.color}  • ${service.name}${reset} - http://localhost:${service.port}`);
  });
  console.log('');

  // Start services sequentially with delay
  for (const service of services) {
    try {
      await startService(service);
      // Wait between service starts
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`❌ Failed to start ${service.name}:`, error.message);
    }
  }

  console.log('\n✨ All services started!');
  console.log('\n🔍 Health Checks:');
  console.log('  • API Gateway: http://localhost:3000/health');
  console.log('  • Price Intelligence: http://localhost:3001/');
  console.log('  • User Management: http://localhost:3002/');
  console.log('  • Language Processing: http://localhost:3003/');
  console.log('  • Negotiation Coach: http://localhost:3004/');
  console.log('  • Alert Service: http://localhost:3005/');

  console.log('\n💡 Press Ctrl+C to stop all services');
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down all services...');

  processes.forEach(({ service, process }) => {
    log(service, 'Stopping...');
    process.kill('SIGTERM');
  });

  setTimeout(() => {
    console.log('\n✅ All services stopped');
    process.exit(0);
  }, 2000);
});

process.on('SIGTERM', () => {
  process.emit('SIGINT');
});

startAllServices().catch(console.error);