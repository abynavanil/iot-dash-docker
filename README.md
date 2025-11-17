# Fullstack IoT Dashboard

A complete full-stack IoT application that receives real-time sensor data via MQTT, stores it in PostgreSQL, and displays it in a live React dashboard with real-time charts.

## 🏗️ Architecture

```
IoT Devices/Simulator → MQTT Broker (HiveMQ) → Backend Server → PostgreSQL Database
                                                               ↓
                                                       WebSocket Server
                                                               ↓
                                                       React Dashboard
```

## 📦 Sharing This Project

To share this project with your technical lead or team:

1. **Package the project** (excluding node_modules and build artifacts):

   ```bash
   # Create a zip file (excludes node_modules, .git, etc.)
   zip -r fullstack-iot.zip . -x "*.git*" "*/node_modules/*" "*/dist/*" "*.log"
   ```

2. **Or share via Git repository**:

   - The `.gitignore` file is already configured
   - Clone the repo and run `docker-compose up --build -d`

3. **What to include when sharing**:

   - ✅ All source code files
   - ✅ `docker-compose.yml`
   - ✅ `Dockerfile` files
   - ✅ `package.json` files
   - ✅ `README.md` and documentation
   - ❌ `node_modules/` (will be installed in Docker)
   - ❌ `.env` files (use `.env.example` as template)
   - ❌ `dist/` or build artifacts

4. **Recipient needs**:
   - Docker and Docker Compose installed
   - Run: `docker-compose up --build -d`
   - Access: http://localhost:3000

## 🚀 Quick Start with Docker

### Prerequisites

- **Docker** (version 20.10 or higher)
- **Docker Compose** (version 2.0 or higher)

To verify you have Docker installed:

```bash
docker --version
docker-compose --version
```

### Step 1: Clone or Download the Project

```bash
cd fullstack-iot
```

### Step 2: Start All Services

Run this single command to build and start all services:

```bash
docker-compose up --build -d
```

This will:

- Build the backend and frontend Docker images
- Start PostgreSQL database
- Start the backend API server
- Start the frontend dashboard
- Start the data simulator

### Step 3: Access the Application

Once all containers are running, access:

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5050
- **WebSocket Server**: ws://localhost:8081
- **PostgreSQL Database**: localhost:5432

### Step 4: Verify Services are Running

Check container status:

```bash
docker-compose ps
```

View logs:

```bash
docker-compose logs -f
```

View logs for a specific service:

```bash
docker-compose logs -f backend
docker-compose logs -f simulator
docker-compose logs -f dashboard
```

## 📦 What's Included

### Services

1. **PostgreSQL Database** (`db`)

   - Stores all sensor data
   - Persistent volume for data retention
   - Health checks enabled

2. **Backend API Server** (`backend`)

   - Node.js + Express
   - MQTT client (subscribes to `factory/#` topics)
   - REST API endpoints
   - WebSocket server for real-time updates
   - Port: 5050 (HTTP), 8081 (WebSocket)

3. **Frontend Dashboard** (`dashboard`)

   - React + Vite
   - Real-time charts (ApexCharts)
   - MQTT publisher component
   - Served via Nginx
   - Port: 3000

4. **Data Simulator** (`simulator`)
   - Automatically publishes sensor data
   - Simulates multiple sensors:
     - `factory/energy/1`
     - `factory/energy/2`
     - `factory/temperature`
     - `factory/humidity`
     - `factory/pressure`

## 🔧 Configuration

### Environment Variables

The project uses default values, but you can customize them by creating a `.env` file:

```env
# PostgreSQL Configuration
POSTGRES_USER=admin
POSTGRES_PASSWORD=admin123
POSTGRES_DB=iot_data
POSTGRES_PORT=5432

# Backend Configuration
SERVER_PORT=5000
WS_PORT=8080
```

### Default Credentials

- **PostgreSQL User**: `admin`
- **PostgreSQL Password**: `admin123`
- **Database Name**: `iot_data`

⚠️ **Note**: Change these credentials in production!

## 📡 API Endpoints

### REST API (Backend)

- `GET /api/topics` - Get all available topics from database
- `GET /api/history?topic=<topic_name>` - Get last 50 records for a topic

### WebSocket

- Connect to: `ws://localhost:8081`
- Receives real-time sensor data updates
- Receives new topic discovery notifications

## 🛠️ Common Docker Commands

### Start Services

```bash
docker-compose up -d
```

### Stop Services

```bash
docker-compose down
```

### Stop and Remove Volumes (⚠️ Deletes Database Data)

```bash
docker-compose down -v
```

### Rebuild After Code Changes

```bash
docker-compose up --build -d
```

### Restart a Specific Service

```bash
docker-compose restart backend
docker-compose restart simulator
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f simulator
docker-compose logs -f dashboard
docker-compose logs -f db
```

### Execute Commands in Containers

```bash
# Access backend container
docker-compose exec backend sh

# Access database
docker-compose exec db psql -U admin -d iot_data
```

### Check Container Status

```bash
docker-compose ps
```

## 🧪 Testing the Application

1. **Access the Dashboard**: Open http://localhost:3000
2. **View Live Data**: The simulator is automatically publishing data every second
3. **Select a Topic**: Use the dropdown to view different sensor data
4. **Publish Custom Data**: Use the Publisher component to send custom MQTT messages

## 📊 Database Access

### Connect to PostgreSQL

```bash
docker-compose exec db psql -U admin -d iot_data
```

### Query Sensor Data

```sql
-- View all sensor data
SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 10;

-- View data for a specific topic
SELECT * FROM sensor_data WHERE topic = 'factory/temperature' ORDER BY created_at DESC;

-- Count records per topic
SELECT topic, COUNT(*) as count FROM sensor_data GROUP BY topic;
```

### Export Data

```bash
docker-compose exec db pg_dump -U admin iot_data > backup.sql
```

## 🔍 Troubleshooting

### Containers Won't Start

1. Check if ports are already in use:

   ```bash
   lsof -i :3000
   lsof -i :5050
   lsof -i :5432
   ```

2. Check Docker logs:
   ```bash
   docker-compose logs
   ```

### Database Connection Issues

1. Ensure database is healthy:

   ```bash
   docker-compose ps
   ```

   The `db` service should show "healthy"

2. Check database logs:
   ```bash
   docker-compose logs db
   ```

### Backend Not Receiving MQTT Messages

1. Check simulator logs:

   ```bash
   docker-compose logs simulator
   ```

2. Verify MQTT broker connection (HiveMQ public broker should be accessible)

### Frontend Not Loading

1. Check if dashboard container is running:

   ```bash
   docker-compose ps dashboard
   ```

2. Check dashboard logs:

   ```bash
   docker-compose logs dashboard
   ```

3. Rebuild the frontend:
   ```bash
   docker-compose up --build dashboard
   ```

## 🏃 Running Without Docker (Development)

### Backend

```bash
cd iot-backend
npm install
npm start
```

### Frontend

```bash
cd iot-dashboard
npm install
npm run dev
```

### Simulator

```bash
cd iot-backend
npm run simulator
```

**Note**: You'll need to set up PostgreSQL separately and configure environment variables.

## 📁 Project Structure

```
fullstack-iot/
├── docker-compose.yml          # Docker Compose configuration
├── README.md                   # This file
├── iot-backend/                # Backend service
│   ├── Dockerfile
│   ├── server.js               # Express server + MQTT + WebSocket
│   ├── simulator.js            # Data simulator script
│   └── package.json
├── iot-dashboard/              # Frontend service
│   ├── Dockerfile
│   ├── src/
│   │   ├── components/        # React components
│   │   └── pages/             # Dashboard pages
│   └── package.json
└── ARCHITECTURE.md             # Detailed architecture docs
```

## 🔐 Security Notes

- Default database credentials are for development only
- Change passwords before deploying to production
- MQTT broker (HiveMQ) is public - use authentication in production
- Consider using environment variables for sensitive data

## 📚 Additional Documentation

- `ARCHITECTURE.md` - Detailed architecture explanation
- `CURRENT_SETUP.md` - Current setup details
- `AUTOMATIC_SIMULATION.md` - Simulator documentation
- `HIVEMQ_PUBLISH_GUIDE.md` - MQTT publishing guide

## 🤝 Support

For issues or questions:

1. Check the logs: `docker-compose logs`
2. Review the troubleshooting section above
3. Check the additional documentation files

## 📝 License

[Add your license here]

---

**Built with**: Node.js, React, PostgreSQL, MQTT, Docker
