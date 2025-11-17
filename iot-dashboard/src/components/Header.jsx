import React from "react";
import "../styles/Header.css";

const Header = () => {
  return (
    <header>
      <h1>IoT Energy Dashboard</h1>
      <div className="header-right">
        <span>🔗 HiveMQ Connected</span>
      </div>
    </header>
  );
};

export default Header;
