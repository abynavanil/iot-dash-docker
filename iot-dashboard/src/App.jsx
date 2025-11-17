import React from "react";
import LiveChart from "./components/LiveChart";
import Header from "./components/Header";
import Publisher from "./components/Publisher"; // optional: send test data
import "./App.css";

function App() {
  return (
    <div className="dashboard-container">
      {/* Header */}
      <Header />

      {/* Main Dashboard Layout */}
      <main className="dashboard-main">
        {/* Publisher (Left Side) */}
        <section className="card publisher-section">
          <h2 className="section-title">📡 Publish Sensor Data</h2>
          <Publisher />
        </section>

        {/* Live Chart (Right Side) */}
        <section className="card chart-section">
          <h2 className="section-title">⚡ Live Energy Data</h2>
          <LiveChart />
        </section>
      </main>
    </div>
  );
}

export default App;
