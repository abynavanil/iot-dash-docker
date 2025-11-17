# Current Setup - Manual Data Publishing

## Current State

**Data is currently sent manually** using one of these methods:

### Method 1: Publisher Component (Built-in)
- Located in your React dashboard
- Click "Connect to HiveMQ"
- Enter topic name (e.g., `factory/energy/1`)
- Enter sensor value (e.g., `42.5`)
- Click "Publish"
- ✅ Data appears in your chart immediately

### Method 2: HiveMQ Online Client
- Go to: https://www.hivemq.com/demos/websocket-client/
- Connect to broker
- Publish to topic with JSON payload
- ✅ Data appears in your chart

## Current Data Flow

```
Manual Input (You)
    ↓
Publisher Component OR HiveMQ Online Client
    ↓
HiveMQ Public Broker (broker.hivemq.com)
    ↓
Your Backend (subscribed to factory/#)
    ↓
PostgreSQL Database (stores data)
    ↓
WebSocket Broadcast
    ↓
LiveChart Dashboard (displays in real-time)
```

## What Happens When You Publish

1. **You manually enter** topic and value
2. **MQTT message sent** to HiveMQ broker
3. **Backend receives** message (subscribed to `factory/#`)
4. **Data saved** to PostgreSQL database
5. **WebSocket broadcast** to all connected frontend clients
6. **Chart updates** in real-time

## Options for Automation

If you want to automate data generation instead of manual publishing:

### Option 1: Simulate IoT Devices (Backend Script)
Create a script that automatically publishes data at intervals to simulate real IoT sensors.

### Option 2: Connect Real IoT Devices
Connect actual IoT devices (Arduino, ESP32, Raspberry Pi) that publish sensor data automatically.

### Option 3: Scheduled Data Generation
Set up a cron job or scheduled task that generates and publishes data periodically.

Would you like me to set up automatic data simulation? I can create a script that:
- Publishes data every few seconds
- Simulates multiple sensors
- Generates realistic sensor values
- Runs automatically in the background

## Current Limitations

- ✅ **Manual publishing works perfectly**
- ⚠️ **Requires you to click "Publish" each time**
- ⚠️ **No automatic data generation**
- ⚠️ **No real IoT devices connected yet**

## Next Steps

1. **Keep manual** - Perfect for testing and development
2. **Add automation** - Simulate IoT devices with automatic data generation
3. **Connect real devices** - Integrate actual IoT sensors

Let me know which option you'd like to implement!

