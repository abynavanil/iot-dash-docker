import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import axios from "axios";
import "../styles/LiveChart.css";

const WS_URL = "ws://localhost:8081"; // WebSocket server (Node backend) - matches docker-compose host mapping
const API_BASE = "http://localhost:5050"; // Backend REST API base URL

const LiveChart = () => {
  const [topics, setTopics] = useState([]);
  // ✅ Restore last selected topic from localStorage on refresh
  const [selectedTopic, setSelectedTopic] = useState(() => {
    const saved = localStorage.getItem("selectedTopic");
    return saved || "";
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Save selected topic to localStorage whenever it changes
  useEffect(() => {
    if (selectedTopic) {
      localStorage.setItem("selectedTopic", selectedTopic);
    }
  }, [selectedTopic]);

  // ✅ Fetch available topics on load and set up WebSocket for topic updates
  useEffect(() => {
    let isCleaningUp = false;
    let topicWs = null;
    let refreshInterval = null;

    const fetchTopics = async () => {
      if (isCleaningUp) return;
      try {
        const res = await axios.get(`${API_BASE}/api/topics`);
        console.log("✅ Available topics:", res.data);
        setTopics((prevTopics) => {
          // Merge with existing topics to avoid duplicates
          const merged = [...new Set([...prevTopics, ...res.data])].sort();
          return merged;
        });
      } catch (err) {
        console.error("❌ Error fetching topics:", err);
      }
    };

    // Initial fetch
    fetchTopics();

    // ✅ Periodic refresh as fallback (every 3 seconds) - ensures topics appear even if WebSocket fails
    refreshInterval = setInterval(() => {
      if (!isCleaningUp) {
        fetchTopics();
      }
    }, 3000);

    // ✅ WebSocket connection to listen for new topics in real-time
    const connectWebSocket = () => {
      try {
        topicWs = new WebSocket(WS_URL);

        topicWs.onopen = () => {
          if (!isCleaningUp) {
            console.log("🔌 Topic WebSocket connected...");
          }
        };

        topicWs.onmessage = (event) => {
          if (isCleaningUp) return;
          try {
            const msg = JSON.parse(event.data);
            // When we receive data for a new topic, add it to the topics list immediately
            setTopics((prevTopics) => {
              if (!prevTopics.includes(msg.topic)) {
                console.log(
                  "🆕 New topic discovered via WebSocket:",
                  msg.topic
                );
                return [...prevTopics, msg.topic].sort();
              }
              return prevTopics;
            });
          } catch (err) {
            console.error("⚠️ Topic WebSocket parse error:", err);
          }
        };

        topicWs.onerror = (err) => {
          // Suppress errors during cleanup (React StrictMode in dev)
          // Only log if it's a real error, not during cleanup
          if (!isCleaningUp) {
            // Check if WebSocket is actually in an error state
            if (topicWs && topicWs.readyState !== WebSocket.CLOSED) {
              // Silently handle - will reconnect automatically
              console.log("⚠️ Topic WebSocket error (will reconnect)...");
            }
          }
        };

        topicWs.onclose = () => {
          if (!isCleaningUp) {
            console.log("❌ Topic WebSocket disconnected. Will reconnect...");
            // Reconnect after 2 seconds if not cleaning up
            setTimeout(() => {
              if (!isCleaningUp) {
                connectWebSocket();
              }
            }, 2000);
          }
        };
      } catch (err) {
        console.error("⚠️ Failed to create WebSocket:", err);
      }
    };

    // Connect WebSocket
    connectWebSocket();

    return () => {
      isCleaningUp = true;
      // Clear interval
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
      // Close WebSocket if it exists
      if (topicWs) {
        if (
          topicWs.readyState === WebSocket.CONNECTING ||
          topicWs.readyState === WebSocket.OPEN
        ) {
          topicWs.close();
        }
      }
    };
  }, []);

  // ✅ Fetch history & connect WebSocket when topic changes
  useEffect(() => {
    if (!selectedTopic) return;

    let isCleaningUp = false;
    setLoading(true);

    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/history`, {
          params: { topic: selectedTopic },
        });
        console.log(
          `✅ History for ${selectedTopic}:`,
          res.data.length,
          "rows"
        );

        const formatted = res.data.reverse().map((row) => ({
          x: new Date(row.created_at),
          y: parseFloat(row.value),
        }));

        if (!isCleaningUp) {
          setData(formatted);
          setLoading(false);
        }
      } catch (err) {
        if (!isCleaningUp) {
          console.error("❌ Error fetching history:", err);
          setLoading(false);
        }
      }
    };

    fetchHistory();

    // ✅ WebSocket connection for live data updates (only for selected topic)
    const dataWs = new WebSocket(WS_URL);

    dataWs.onopen = () => {
      if (!isCleaningUp) {
        console.log("🔌 Data WebSocket connected...");
      }
    };
    dataWs.onmessage = (event) => {
      if (isCleaningUp) return;
      try {
        const msg = JSON.parse(event.data);
        // Only update chart if this message is for the selected topic
        if (msg.topic === selectedTopic) {
          console.log("📥 Live update:", msg);
          setData((prev) => [
            ...prev.slice(-49),
            { x: new Date(msg.time), y: msg.value },
          ]);
        }
      } catch (err) {
        console.error("⚠️ Data WebSocket parse error:", err);
      }
    };
    dataWs.onerror = (err) => {
      // Suppress errors during cleanup (React StrictMode in dev)
      if (!isCleaningUp) {
        // Silently handle - errors during connection are normal
        if (dataWs && dataWs.readyState === WebSocket.OPEN) {
          console.log("⚠️ Data WebSocket error (will reconnect)...");
        }
      }
    };
    dataWs.onclose = () => {
      if (!isCleaningUp) {
        console.log("❌ Data WebSocket disconnected.");
      }
    };

    return () => {
      isCleaningUp = true;
      // Only close if WebSocket is open or connecting (not already closed)
      if (
        dataWs.readyState === WebSocket.CONNECTING ||
        dataWs.readyState === WebSocket.OPEN
      ) {
        console.log("🧹 Closing Data WebSocket...");
        dataWs.close();
      }
    };
  }, [selectedTopic]);

  // ✅ Chart configuration
  const chartOptions = {
    chart: {
      id: "realtime",
      type: "line",
      height: 350,
      animations: {
        enabled: true,
        easing: "linear",
        dynamicAnimation: { speed: 600 },
      },
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    stroke: { curve: "smooth", width: 3 },
    grid: { borderColor: "#e7e7e7" },
    markers: { size: 0 },
    dataLabels: { enabled: false },
    xaxis: {
      type: "datetime",
      labels: { datetimeUTC: false, format: "HH:mm:ss" },
      title: { text: "Time" },
    },
    yaxis: {
      title: { text: "Value" },
      min: 0,
    },
    title: {
      text: selectedTopic
        ? `📊 Live Data — ${selectedTopic}`
        : "📡 Select a topic to view live data",
      align: "center",
      style: { fontSize: "18px", fontWeight: "600" },
    },
    tooltip: { x: { format: "dd MMM HH:mm:ss" } },
  };

  const chartSeries = [{ name: selectedTopic || "Sensor", data }];

  return (
    <div className="chart-card">
      <div className="topic-selector">
        <label htmlFor="topic">Select Topic:</label>
        <select
          id="topic"
          onChange={(e) => setSelectedTopic(e.target.value)}
          value={selectedTopic}
        >
          <option value="">-- Choose Topic --</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>⏳ Loading data...</p>}
      {!loading && selectedTopic && data.length === 0 && (
        <p>⚠️ No data available for this topic yet.</p>
      )}
      {!selectedTopic && <p>📡 Please select a topic to begin.</p>}

      {selectedTopic && data.length > 0 && (
        <Chart
          options={chartOptions}
          series={chartSeries}
          type="line"
          height={350}
        />
      )}
    </div>
  );
};

export default LiveChart;
