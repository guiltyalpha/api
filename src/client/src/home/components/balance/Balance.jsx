import React, {useState} from "react";
import './Balance.css';
import * as ethers from "ethers";
import MCCToken from '../../../../contracts/artifacts/contracts/MCCToken.sol/MCCToken.json';

// const contractAddress = '0xAB675cF8be299D48145f2fF754f43f5A69522B8A';
const contractAddressErc20 = '0x119b7daf752f07b27a5b0e06ffa5a35d6da1859a'; // Erc20
const contractAddressErc721 = '0xc7d7f4dce6a85b0835054d7ecb86bd496585fcd0'; // Erc721

function Balance() {
  const [balance, setBalance] = useState('');
  const [balanceErc20, setBalanceErc20] = useState('');
  const [balanceErc721, setBalanceErc721] = useState('');

  const getBalance = async () => {
    const [account] = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const balance = await provider.getBalance(account);
    setBalance(ethers.utils.formatEther(balance));

    const signer = provider.getSigner();
    const address = await signer.getAddress();
    const contractErc20 = new ethers.Contract(contractAddressErc20, MCCToken.abi, signer);
    const contractErc721 = new ethers.Contract(contractAddressErc721, MCCToken.abi, signer);
    const balanceOfErc20 = await contractErc20.balanceOf(address);
    const balanceOfErc721 = await contractErc721.balanceOf(address);
    setBalanceErc20(balanceOfErc20.toString());
    setBalanceErc721(balanceOfErc721.toString());
  }

  return (
    <div className="c-balance">
      <h5>Your balance: {balance}</h5>
      <h5>Your balance Erc20: {balanceErc20}</h5>
      <h5>Your balance Erc721: {balanceErc721}</h5>
      <button onClick={() => getBalance()}>Show my balance</button>
    </div>
  );
}

export default Balance;
