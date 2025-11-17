import mqtt from "mqtt";
import dotenv from "dotenv";

dotenv.config();

// ✅ MQTT connection (same as backend)
const MQTT_URL = "wss://broker.hivemq.com:8884/mqtt";

// ✅ Simulated sensors configuration
const sensors = [
  { topic: "factory/energy/1", min: 50, max: 150, current: 100, trend: 1 },
  { topic: "factory/energy/2", min: 80, max: 200, current: 140, trend: -1 },
  { topic: "factory/temperature", min: 20, max: 35, current: 25, trend: 1 },
  { topic: "factory/humidity", min: 40, max: 80, current: 60, trend: 1 },
  { topic: "factory/pressure", min: 1000, max: 1100, current: 1050, trend: -1 },
];

// ✅ Connect to MQTT broker
const client = mqtt.connect(MQTT_URL, {
  clientId: `simulator_${Math.random().toString(16).slice(2, 8)}`,
  clean: true,
});

client.on("connect", () => {
  console.log("✅ Simulator connected to HiveMQ broker");
  console.log(`📡 Simulating ${sensors.length} sensors...`);
  console.log("🔄 Publishing data every 1 second...\n");

  // ✅ Start publishing data for each sensor
  sensors.forEach((sensor) => {
    setInterval(() => {
      publishSensorData(sensor);
    }, 1000); // Publish every 1 second
  });

  // ✅ Publish initial data immediately
  sensors.forEach((sensor) => {
    publishSensorData(sensor);
  });
});

client.on("error", (err) => {
  console.error("❌ Simulator MQTT error:", err.message);
});

// ✅ Generate and publish sensor data
function publishSensorData(sensor) {
  // Simulate realistic sensor values with small variations
  const variation = (Math.random() - 0.5) * 2; // -1 to +1
  sensor.current += variation * sensor.trend;

  // Keep value within bounds
  if (sensor.current > sensor.max) {
    sensor.current = sensor.max;
    sensor.trend = -1; // Reverse trend
  } else if (sensor.current < sensor.min) {
    sensor.current = sensor.min;
    sensor.trend = 1; // Reverse trend
  }

  // Round to 2 decimal places
  const value = Math.round(sensor.current * 100) / 100;

  // Create payload
  const payload = JSON.stringify({ value });

  // Publish to MQTT
  client.publish(sensor.topic, payload, { qos: 0 }, (err) => {
    if (err) {
      console.error(`❌ Error publishing to ${sensor.topic}:`, err.message);
    } else {
      console.log(`📤 [${sensor.topic}] Published: ${value}`);
    }
  });
}

// ✅ Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n🛑 Stopping simulator...");
  client.end();
  process.exit(0);
});

console.log("🚀 Starting IoT Data Simulator...");
console.log("Press Ctrl+C to stop\n");

