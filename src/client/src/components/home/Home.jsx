import './Home.css';
import React from "react";
import {Link} from "react-router-dom";

function Home() {
  return (
    <div className="App">
      <header className="App-header">
        <div>
          <Link to="/install">Install</Link>
        </div>
        <div>
          <Link to="/balance">Balance</Link>
        </div>
      </header>
    </div>
  );
}

export default Home;
