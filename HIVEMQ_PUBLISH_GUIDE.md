# How to Publish Data Using HiveMQ Online MQTT Client

Instead of using the built-in Publisher component, you can publish data directly from HiveMQ's web-based MQTT client. This simulates real IoT devices publishing sensor data.

## Step-by-Step Guide

### 1. Access HiveMQ WebSocket Client

1. Go to: **https://www.hivemq.com/demos/websocket-client/**
2. This is HiveMQ's free public MQTT broker with a web-based client interface

### 2. Connect to the Broker

1. Click **"Connect"** button (top left)
2. Use these connection settings:
   - **Host**: `broker.hivemq.com`
   - **Port**: `8000` (WebSocket port - non-secure)
   - **Path**: `/mqtt` (if there's a path field)
   - **Client ID**: Auto-generated (or use your own like `web_client_123`)
   - **Protocol**: `ws` (WebSocket, not WSS)
3. Click **"Connect"**
4. You should see "Connected" status

**Alternative Connection Settings** (if port 8000 doesn't work):

- **Host**: `broker.hivemq.com`
- **Port**: `8884` (Secure WebSocket - WSS)
- **Protocol**: `wss` (if available)
- **Path**: `/mqtt`

**Troubleshooting Connection Issues:**

- If connection times out, try port `8000` first (non-secure)
- Make sure you're using `broker.hivemq.com` (not `www.hivemq.com`)
- Some networks block WebSocket connections - try a different network or use a VPN
- Clear browser cache and try again

### 3. Subscribe to Topics (Optional - for testing)

1. Click **"Add New Topic Subscription"**
2. Enter topic: `factory/#` (to see all factory topics)
3. Click **"Subscribe"**
4. You'll see messages published to these topics

### 4. Publish Data to a Topic

1. Scroll down to the **"Publish"** section
2. Enter the following:
   - **Topic**: `factory/energy/1` (or any topic name like `sensor/temperature`, `device/001`, etc.)
   - **Payload**: JSON format:
     ```json
     { "value": 42.5 }
     ```
   - **QoS**: `0` (default)
3. Click **"Publish"**

### 5. Watch Your Dashboard Update

- Your backend server (running on port 5050) is subscribed to `factory/#`
- When you publish from HiveMQ:
  1. Backend receives the MQTT message
  2. Backend stores it in PostgreSQL database
  3. Backend broadcasts via WebSocket to your frontend
  4. Your LiveChart dashboard updates in real-time! 🎉

## Example Payloads

### Energy Sensor

```json
{ "value": 125.5 }
```

Topic: `factory/energy/1`

### Temperature Sensor

```json
{ "value": 23.7 }
```

Topic: `sensor/temperature`

### Humidity Sensor

```json
{ "value": 65.2 }
```

Topic: `sensor/humidity`

### Custom Device

```json
{ "value": 100 }
```

Topic: `device/001`

## Important Notes

1. **Topic Format**: Use any topic name you want. Topics with slashes work fine (e.g., `factory/energy/1`)

2. **Payload Format**: Must be valid JSON with a `value` field:

   ```json
   { "value": 42.5 }
   ```

3. **Backend Subscription**: Your backend subscribes to `#` (all topics), which means:

   - ✅ `factory/energy/1` - Will be received
   - ✅ `factory/energy/2` - Will be received
   - ✅ `factory/temperature` - Will be received
   - ✅ `sensor/temp` - Will be received
   - ✅ `device/001` - Will be received
   - ✅ **Any topic name** - Will be received!

4. **To Restrict to Factory Topics Only**: If you want to only receive `factory/` topics, change the backend subscription to:
   ```javascript
   mqttClient.subscribe("factory/#", ...)
   ```

## Testing Workflow

1. **Start your backend**: `npm start` in `iot-backend/`
2. **Start your frontend**: `npm run dev` in `iot-dashboard/`
3. **Open HiveMQ client**: https://www.hivemq.com/demos/websocket-client/
4. **Connect** to broker (use settings from Step 2 above)
5. **Publish** data with topic `factory/energy/1` and payload `{"value": 50}`
6. **Watch** your dashboard update in real-time!

## Troubleshooting Connection Timeout

If you're getting "Connect timed out" error:

### Solution 1: Try Different Ports

1. First try: **Port 8000** with **Protocol: ws** (non-secure)
2. If that fails, try: **Port 8884** with **Protocol: wss** (secure)
3. Make sure **Path** is set to `/mqtt` if there's a path field

### Solution 2: Check Network/Firewall

- Some corporate networks or firewalls block WebSocket connections
- Try using a different network (mobile hotspot, home WiFi)
- Or use a VPN

### Solution 3: Use Alternative MQTT Clients

If the web client doesn't work, use desktop clients:

**MQTTX** (Recommended - Free & Easy):

1. Download: https://mqttx.app/
2. Install and open
3. Create new connection:
   - **Name**: HiveMQ Public
   - **Host**: `broker.hivemq.com`
   - **Port**: `1883` (TCP) or `8000` (WebSocket)
   - **Protocol**: MQTT
4. Connect and publish!

**MQTT.fx**:

1. Download: https://mqttfx.jensd.de/
2. Connection settings:
   - **Broker Address**: `broker.hivemq.com`
   - **Broker Port**: `1883`
   - **Client ID**: Any unique name

### Solution 4: Use Your Built-in Publisher

If external clients don't work, you can always use the built-in Publisher component in your dashboard - it's already configured and working!
