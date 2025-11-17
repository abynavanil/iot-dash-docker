# Automatic Data Simulation - Setup Guide

## Overview

The automatic data simulator publishes sensor data to MQTT topics **every 1 second**, simulating real IoT devices. When you select a topic in the dashboard, you'll see **live updates every second** in real-time!

## How It Works

```
Simulator Script
    ↓ (publishes every 1 second)
HiveMQ Broker
    ↓ (forwards to subscribers)
Your Backend (subscribed to factory/#)
    ↓ (stores & broadcasts)
PostgreSQL Database + WebSocket
    ↓ (real-time updates)
LiveChart Dashboard (updates every second!)
```

## Simulated Sensors

The simulator automatically publishes data for these topics:

1. **factory/energy/1** - Energy sensor (50-150 range)
2. **factory/energy/2** - Energy sensor (80-200 range)
3. **factory/temperature** - Temperature sensor (20-35°C range)
4. **factory/humidity** - Humidity sensor (40-80% range)
5. **factory/pressure** - Pressure sensor (1000-1100 range)

Each sensor:
- Publishes data **every 1 second**
- Generates realistic values with small variations
- Reverses trend when hitting min/max bounds
- Creates smooth, realistic data patterns

## How to Run

### Step 1: Start Your Backend Server

```bash
cd iot-backend
npm start
```

Keep this running in one terminal.

### Step 2: Start the Simulator

Open a **new terminal** and run:

```bash
cd iot-backend
npm run simulator
```

You should see:
```
✅ Simulator connected to HiveMQ broker
📡 Simulating 5 sensors...
🔄 Publishing data every 1 second...

📤 [factory/energy/1] Published: 100.25
📤 [factory/energy/2] Published: 140.12
📤 [factory/temperature] Published: 25.34
📤 [factory/humidity] Published: 60.45
📤 [factory/pressure] Published: 1050.23
```

### Step 3: Start Your Frontend

```bash
cd iot-dashboard
npm run dev
```

### Step 4: View Live Updates

1. Open your dashboard in the browser
2. **Select a topic** from the dropdown (e.g., `factory/energy/1`)
3. **Watch the chart update every second** in real-time! 🎉

## Live Updates Every Second

When you select a topic:
- ✅ Chart loads historical data (last 50 points)
- ✅ **New data arrives every 1 second via WebSocket**
- ✅ Chart updates **instantly** as data arrives
- ✅ Smooth, real-time visualization

## Customizing the Simulator

Edit `iot-backend/simulator.js` to:

### Add More Sensors

```javascript
const sensors = [
  { topic: "factory/energy/1", min: 50, max: 150, current: 100, trend: 1 },
  { topic: "factory/my-sensor", min: 0, max: 100, current: 50, trend: 1 },
  // Add more sensors here...
];
```

### Change Update Frequency

Change `1000` (1 second) to any interval in milliseconds:

```javascript
setInterval(() => {
  publishSensorData(sensor);
}, 2000); // Every 2 seconds
// or
}, 500); // Every 0.5 seconds
```

### Adjust Value Ranges

```javascript
{ topic: "factory/temperature", min: 20, max: 35, current: 25, trend: 1 }
// min: minimum value
// max: maximum value
// current: starting value
// trend: 1 (increasing) or -1 (decreasing)
```

## Stopping the Simulator

Press **Ctrl+C** in the simulator terminal to stop it gracefully.

## Troubleshooting

### Simulator Not Publishing

- ✅ Make sure backend is running first
- ✅ Check HiveMQ connection (should see "✅ Simulator connected")
- ✅ Verify topics start with `factory/` (backend subscribes to `factory/#`)

### Chart Not Updating

- ✅ Make sure backend is running
- ✅ Check browser console for WebSocket connection
- ✅ Verify you've selected a topic from the dropdown
- ✅ Check backend logs for "📤 Broadcasting" messages

### Data Not Appearing

- ✅ Wait a few seconds after starting simulator
- ✅ Refresh the topic list (should auto-update)
- ✅ Select the topic again to reload data

## Running Both Together

You can run:
- ✅ **Backend** (receives MQTT, stores data, broadcasts via WebSocket)
- ✅ **Simulator** (publishes data every second)
- ✅ **Frontend** (displays live charts)

All three can run simultaneously! The simulator publishes → backend receives → frontend displays.

## Example Workflow

1. **Terminal 1**: `npm start` (backend)
2. **Terminal 2**: `npm run simulator` (data generator)
3. **Terminal 3**: `npm run dev` (frontend)
4. **Browser**: Open dashboard, select `factory/energy/1`
5. **Watch**: Chart updates every second with new data! 📊

Enjoy your automatic IoT data simulation! 🚀

