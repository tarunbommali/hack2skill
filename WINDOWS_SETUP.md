# Windows Setup Guide - Quick Start

## 🚀 Option 1: Docker (Easiest)

### Install Docker Desktop
1. Download Docker Desktop from https://www.docker.com/products/docker-desktop/
2. Install and restart your computer
3. Start Docker Desktop

### Start Dependencies
```powershell
# Start Redis and MongoDB containers
docker run -d --name redis-mandi -p 6379:6379 redis:7-alpine
docker run -d --name mongodb-mandi -p 27017:27017 mongo:7

# Verify containers are running
docker ps
```

## 🚀 Option 2: Native Installation

### Install Chocolatey (Package Manager)
```powershell
# Run as Administrator
Set-ExecutionPolicy Bypass -Scope Process -Force
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

### Install Redis and MongoDB
```powershell
# Install dependencies
choco install redis-64 mongodb -y

# Start Redis (in new terminal)
redis-server

# Start MongoDB (in another new terminal)  
mongod
```

## 🔧 Setup Platform

### 1. Install Dependencies
```powershell
npm install
```

### 2. Create Environment File
```powershell
# Copy example environment file
copy .env.example .env

# Edit .env file with your settings (optional for basic testing)
notepad .env
```

### 3. Verify Dependencies
```powershell
npm run verify
```

### 4. Build and Start
```powershell
# Build all services
npm run build

# Start all services
npm start
```

## ✅ Verification

Open these URLs in your browser:
- API Gateway: http://localhost:3000/health
- Price Intelligence: http://localhost:3001/
- User Management: http://localhost:3002/
- Language Processing: http://localhost:3003/
- Negotiation Coach: http://localhost:3004/
- Alert Service: http://localhost:3005/

## 🛠️ Troubleshooting

### Redis Issues
```powershell
# Check if Redis is running
redis-cli ping
# Should return: PONG

# If not working, try:
redis-server --port 6379
```

### MongoDB Issues
```powershell
# Check if MongoDB is running
mongosh --eval "db.runCommand('ping')"
# Should return: { ok: 1 }

# If not working, try:
mongod --dbpath C:\data\db
```

### Port Conflicts
```powershell
# Check what's using a port
netstat -ano | findstr :3000
netstat -ano | findstr :6379
netstat -ano | findstr :27017

# Kill process using port (replace PID)
taskkill /PID <process_id> /F
```

### Service Startup Issues
```powershell
# Start services individually for debugging
cd services/api-gateway
npm start

# Check logs for specific errors
```

## 🎯 Quick Test

Once everything is running:

```powershell
# Test API Gateway health
curl http://localhost:3000/health

# Should return JSON with status: "healthy"
```

## 📱 Next Steps

1. **Test the web interface**: Open http://localhost:3000 in your browser
2. **Configure external APIs**: Add real API keys to .env for live data
3. **Set up SMS/Email**: Configure Twilio and email for notifications
4. **Deploy to production**: Use Docker containers for deployment

## 🆘 Need Help?

- Check the main SETUP_DEPENDENCIES.md for detailed troubleshooting
- Ensure Windows Defender/Antivirus isn't blocking the services
- Run PowerShell as Administrator if you encounter permission issues
- Make sure ports 3000-3005, 6379, and 27017 are not blocked by firewall