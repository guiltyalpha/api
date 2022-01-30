import './Home.css';
import React from "react";
import {Link} from "react-router-dom";

function Home() {
  const doApiCall = () => {
    fetch('http://localhost:3030/ping',
      {
        mode: 'no-cors',
        method: 'get',
        url: `http://localhost:3030`
      })
      .then(response => console.log(response));
  }

  return (
    <div className="App">
      <div className="c-call">
        <button onClick={() => doApiCall()}>Do API Call</button>
      </div>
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
