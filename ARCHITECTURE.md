# IoT Dashboard Architecture

## Overview
This is a full-stack IoT dashboard that receives real-time sensor data from IoT devices, stores it in a database, and displays it in live charts.

## Data Flow

```
IoT Device → MQTT Broker (HiveMQ) → Backend Server → PostgreSQL Database
                                                      ↓
                                              WebSocket Server
                                                      ↓
                                              Frontend Dashboard
```

## Components & Their Purpose

### 1. **MQTT (Message Queuing Telemetry Transport)**
- **Purpose**: Communication protocol for IoT devices
- **Why**: Lightweight, designed for low-bandwidth, high-latency networks
- **How it works**: 
  - IoT devices publish sensor data to topics (e.g., `factory/energy/1`, `sensor/temperature`)
  - Backend subscribes to `factory/#` to receive all messages
  - Uses HiveMQ public broker (free for development)

### 2. **WebSocket**
- **Purpose**: Real-time bidirectional communication between backend and frontend
- **Why WebSocket instead of REST polling?**
  - **Instant updates**: No need to constantly poll the server
  - **Efficient**: Server pushes data only when new data arrives
  - **Low latency**: Direct connection, no HTTP overhead per message
  - **Live charts**: Chart updates instantly as data arrives
- **How it works**:
  1. Backend receives MQTT message → stores in database
  2. Backend broadcasts via WebSocket to all connected frontend clients
  3. Frontend receives WebSocket message → updates chart in real-time
  4. Frontend also discovers new topics automatically via WebSocket

### 3. **REST API**
- **Purpose**: Fetch historical data and initial topic list
- **Endpoints**:
  - `GET /api/topics` - Get all available topics from database
  - `GET /api/history?topic=xxx` - Get last 50 records for a topic
- **Why**: WebSocket is for live data, REST is for historical queries

### 4. **PostgreSQL Database**
- **Purpose**: Persistent storage of all sensor readings
- **Schema**: `sensor_data` table stores `topic`, `value`, `created_at`
- **Why**: Allows historical analysis, data persistence, and topic discovery

## How to Use

### Creating a New Topic
1. In the **Publisher** component, type any topic name (e.g., `sensor/temperature`, `device/001`)
2. Enter a sensor value
3. Click "Publish"
4. The topic will automatically appear in the **LiveChart** topic selector
5. Select the topic to view live data in the chart

### Real-Time Updates
- When you publish data to a topic, it:
  1. Goes to MQTT broker
  2. Backend receives it and stores in database
  3. Backend broadcasts via WebSocket
  4. Frontend receives it and updates the chart instantly (if that topic is selected)

## Technology Stack

- **Frontend**: React + Vite, ApexCharts for visualization
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **MQTT Broker**: HiveMQ (public broker)
- **Real-time**: WebSocket (ws library)
- **MQTT Client**: mqtt.js

