# 🚀 Quick Start Guide

## Prerequisites
- Docker & Docker Compose installed

## Start the Project

```bash
# 1. Navigate to project directory
cd fullstack-iot

# 2. Start all services
docker-compose up --build -d

# 3. Wait for services to start (about 30 seconds)
docker-compose ps
```

## Access the Application

- **Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5050
- **API Docs**: 
  - `GET /api/topics` - List all topics
  - `GET /api/history?topic=<name>` - Get topic history

## Verify It's Working

1. Open http://localhost:3000 in your browser
2. You should see live sensor data updating automatically
3. The simulator is publishing data every second

## Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Check status
docker-compose ps
```

## Default Credentials

- **PostgreSQL**: 
  - User: `admin`
  - Password: `admin123`
  - Database: `iot_data`
  - Port: `5432`

## Troubleshooting

If something doesn't work:
```bash
# Check logs
docker-compose logs

# Rebuild everything
docker-compose down
docker-compose up --build -d
```

For more details, see `README.md`

