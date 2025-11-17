import React, { useState } from "react";
import mqtt from "mqtt";
import "../styles/Publisher.css";

const MQTT_URL = "wss://broker.hivemq.com:8884/mqtt"; // HiveMQ broker URL

const Publisher = () => {
  const [client, setClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [topic, setTopic] = useState("factory/energy/1");
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("🔌 Disconnected");

  // ✅ Connect to MQTT broker
  const connectBroker = () => {
    const mqttClient = mqtt.connect(MQTT_URL, {
      clientId: `publisher_${Math.random().toString(16).slice(2, 8)}`,
      clean: true,
    });

    mqttClient.on("connect", () => {
      console.log("✅ Connected to HiveMQ Broker");
      setStatus("🟢 Connected to HiveMQ");
      setIsConnected(true);
    });

    mqttClient.on("error", (err) => {
      console.error("❌ MQTT Error:", err.message);
      setStatus("❌ Connection Error");
    });

    mqttClient.on("close", () => {
      console.warn("⚠️ Disconnected from HiveMQ");
      setStatus("🔴 Disconnected");
      setIsConnected(false);
    });

    setClient(mqttClient);
  };

  // ✅ Publish a message
  const publishMessage = () => {
    if (client && isConnected && topic && value) {
      const payload = JSON.stringify({ value: parseFloat(value) });
      client.publish(topic, payload, { qos: 0 });
      console.log(`📤 Published to ${topic}:`, payload);
      setValue("");
      setStatus(`✅ Published to ${topic}`);
    } else {
      setStatus("⚠️ Connect broker & fill fields");
    }
  };

  return (
    <div className="publisher-card">
      <h2>📡 MQTT Publisher</h2>
      <p className="status">{status}</p>

      {!isConnected ? (
        <button className="connect-btn" onClick={connectBroker}>
          Connect to HiveMQ
        </button>
      ) : (
        <>
          <div className="input-group">
            <label>Topic Name (create any topic):</label>
            <input
              type="text"
              placeholder="factory/energy/1, sensor/temperature, device/001, etc."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <small style={{ color: "#666", fontSize: "0.85rem" }}>
              💡 Tip: Use topics starting with "factory/" (e.g., factory/energy/1, factory/temperature). They will appear in the chart selector automatically!
            </small>
          </div>

          <div className="input-group">
            <label>Value:</label>
            <input
              type="number"
              placeholder="Enter sensor value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>

          <button className="publish-btn" onClick={publishMessage}>
            🚀 Publish
          </button>
        </>
      )}
    </div>
  );
};

export default Publisher;
