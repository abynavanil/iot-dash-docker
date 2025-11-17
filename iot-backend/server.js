import express from "express";
import mqtt from "mqtt";
import { WebSocketServer } from "ws";
import pkg from "pg";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const { Pool } = pkg;

const app = express();

// ✅ CORS Configuration — allow all local origins dynamically
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // allow REST tools
      if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        console.log("✅ CORS allowed:", origin);
        return callback(null, true);
      }
      console.log("❌ CORS blocked:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
const PORT = process.env.SERVER_PORT || 5000;

// ✅ PostgreSQL setup
const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.POSTGRES_HOST || "localhost",
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.POSTGRES_PORT || 5432,
});

pool
  .connect()
  .then(async () => {
    console.log("💾 Connected to PostgreSQL");

    // Ensure the sensor_data table exists to avoid 'relation does not exist' errors
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS sensor_data (
          id SERIAL PRIMARY KEY,
          topic TEXT NOT NULL,
          value DOUBLE PRECISION,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )
      `);
      console.log("✅ Ensured sensor_data table exists");
    } catch (initErr) {
      console.error("❌ Error ensuring sensor_data table:", initErr);
      if (initErr && initErr.stack) console.error(initErr.stack);
    }
  })
  .catch((err) => {
    console.error(
      "❌ PostgreSQL connection error:",
      err && err.message ? err.message : err
    );
    if (err && err.stack) console.error(err.stack);
  });

// ✅ MQTT setup (subscribe to all factory topics)
const MQTT_URL = "wss://broker.hivemq.com:8884/mqtt";

const mqttClient = mqtt.connect(MQTT_URL, {
  protocol: "wss",
  path: "/mqtt",
  connectTimeout: 10000,
  reconnectPeriod: 5000,
  clean: true,
  clientId: `iot_backend_${Math.random().toString(16).slice(2, 8)}`,
});

mqttClient.on("connect", () => {
  console.log(`✅ Connected to HiveMQ broker (WebSocket): ${MQTT_URL}`);

  // Subscribe to factory topics (HiveMQ public broker may restrict # wildcard)
  // You can publish to any topic starting with "factory/"
  mqttClient.subscribe("factory/#", (err) => {
    if (!err)
      console.log(
        "📡 Subscribed to factory/# - receiving data from factory topics"
      );
    else {
      console.error("❌ Subscription error:", err.message);
      // Try subscribing to a specific topic as fallback
      mqttClient.subscribe("factory/energy", (err2) => {
        if (!err2) console.log("📡 Fallback: Subscribed to factory/energy");
        else
          console.error("❌ Fallback subscription also failed:", err2.message);
      });
    }
  });
});

mqttClient.on("message", async (topic, message) => {
  try {
    const payload = JSON.parse(message.toString());
    const value = payload.value;

    console.log(`📥 [${topic}] Received value:`, value);

    // Save to PostgreSQL
    await pool.query(
      "INSERT INTO sensor_data (topic, value, created_at) VALUES ($1, $2, NOW())",
      [topic, value]
    );

    // Broadcast to WebSocket clients
    broadcast({
      topic,
      value,
      time: new Date().toISOString(),
    });
  } catch (err) {
    console.error("❌ Error handling MQTT message:", err.message);
  }
});

mqttClient.on("error", (err) => {
  console.error("❌ MQTT connection error:", err.message);
});

mqttClient.on("reconnect", () => {
  console.log("🔄 Reconnecting to HiveMQ broker...");
});

// ✅ WebSocket setup
const WS_PORT = process.env.WS_PORT || 8080;
const wss = new WebSocketServer({ port: WS_PORT });
let clients = [];

wss.on("connection", (ws) => {
  console.log(`🔌 WebSocket client connected (total: ${clients.length + 1})`);
  clients.push(ws);

  ws.on("error", (err) => {
    console.error("⚠️ WebSocket client error:", err.message);
  });

  ws.on("close", () => {
    clients = clients.filter((c) => c !== ws);
    console.log(
      `🔌 WebSocket client disconnected (remaining: ${clients.length})`
    );
  });
});

wss.on("listening", () => {
  console.log(`🔌 WebSocket server listening on ws://localhost:${WS_PORT}`);
});

function broadcast(data) {
  console.log(
    `📤 Broadcasting to ${clients.length} WebSocket client(s):`,
    data.topic
  );
  clients.forEach((ws) => {
    try {
      if (ws.readyState === 1) {
        // WebSocket.OPEN
        ws.send(JSON.stringify(data));
      }
    } catch (err) {
      console.error("⚠️ WebSocket send error:", err.message);
    }
  });
}

// ✅ REST API — get available topics and history
app.get("/api/topics", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT DISTINCT topic FROM sensor_data ORDER BY topic ASC"
    );
    res.json(result.rows.map((r) => r.topic));
  } catch (err) {
    console.error("❌ Error fetching topics:", err);
    if (err && err.stack) console.error(err.stack);
    res.status(500).json({
      error: err && err.message ? err.message : "Database query failed",
    });
  }
});

// ✅ Get history for a specific topic (using query param to handle topics with slashes)
app.get("/api/history", async (req, res) => {
  try {
    const topic = req.query.topic;
    if (!topic) {
      return res.status(400).json({ error: "Topic parameter is required" });
    }
    console.log(`📡 Fetching history for topic: ${topic}`);
    const result = await pool.query(
      "SELECT * FROM sensor_data WHERE topic=$1 ORDER BY created_at DESC LIMIT 50",
      [topic]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ API /api/history error:", err);
    if (err && err.stack) console.error(err.stack);
    res.status(500).json({
      error: err && err.message ? err.message : "Database query failed",
    });
  }
});

app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
