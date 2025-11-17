import React from "react";
import Publisher from "../components/Publisher";
import LiveChart from "../components/LiveChart";
import "../styles/Dashboard.css";

const Dashboard = () => {
  return (
    <div className="dashboard-container">
      <h2>IoT Energy Dashboard ⚡</h2>
      <div className="grid">
        <Publisher />
        <LiveChart />
      </div>
    </div>
  );
};

export default Dashboard;
