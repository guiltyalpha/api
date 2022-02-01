import './Balance.css';
import {useState} from "react";
import * as ethers from "ethers";

function Balance() {
  const [balance, setBalance] = useState();

  const getBalance = async () => {
    const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(account);
    setBalance(ethers.utils.formatEther(balance));

  }

  return (
    <div className="c-balance">
      <h5>Your balance: {balance}</h5>
      <button onClick={() => getBalance()}>Show my balance</button>
    </div>
  );
}


export default Balance;
