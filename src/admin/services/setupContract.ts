import Web3 from 'web3';
import { AbiItem } from 'web3-utils';
import { Account } from 'web3-core';

import { getChain } from '../../shared/chainId';
import { getConfig } from '../config';
import { SetupContractDto } from '../types/dto/SetupContractDto';

import { ERC20ABI } from '../../shared/contactsData/ERC20ABI';
import { ERC20BIN } from '../../shared/contactsData/ERC20BIN';
import { callProjectContract, ContractMethod } from '../../shared/contract';
import { CPADBIN721 } from '../../shared/contactsData/CPADBIN721';
import { CPADABI721 } from '../../shared/contactsData/CPADABI721';
import { CPADBIN20 } from '../../shared/contactsData/CPADBIN20';
import { CPADABI20 } from '../../shared/contactsData/CPADABI20';
import { ERC721BIN } from '../../shared/contactsData/ERC721BIN';
import { ERC721ABI } from '../../shared/contactsData/ERC721ABI';
import { MintContractDto } from '../types/dto/MintContractDto';

export const setupContract = async (setupContracDto: SetupContractDto) => {
  const chain = await getChain(setupContracDto.network);

  const config = getConfig();

  const web3 = new Web3(chain.node);

  const accountForDeploy = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_DEPLOY);

  console.log('deploy CPAD contract');
  const cpadContractAddress = await deployContract(
    web3,
    setupContracDto.tokenTypeForSale === 'ERC721' ? CPADBIN721 : CPADBIN20,
    (setupContracDto.tokenTypeForSale === 'ERC721' ? CPADABI721 : CPADABI20) as AbiItem[],
    accountForDeploy,
    [],
  );

  const signer = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_SIGN);

  console.log('flip admin status');
  const flipStatus = await callProjectContract(
    {
      contract: cpadContractAddress,
      method: ContractMethod.flipAdminStatus,
      params: { $1wallet: accountForDeploy.address },
    },
    'abi',
    chain.node,
    setupContracDto.tokenTypeForSale === 'ERC721',
  );

  console.log('sign flipData');
  const flipTransaction = await accountForDeploy.signTransaction({
    from: accountForDeploy.address,
    to: cpadContractAddress,
    gas: 8000000,
    data: flipStatus,
  });

  if (!flipTransaction.rawTransaction) throw new Error('Bad signTransaction');

  console.log('send flipData');

  const flipTransactionResult = await web3.eth.sendSignedTransaction(flipTransaction.rawTransaction);

  console.log('flip admin ' + flipTransactionResult.transactionHash);

  console.log('get signerData');
  const signerData = await callProjectContract(
    {
      contract: cpadContractAddress,
      method: ContractMethod.setSigner,
      params: { $1signerWallet: signer.address },
    },
    'abi',
    chain.node,
    setupContracDto.tokenTypeForSale === 'ERC721',
  );

  console.log('sign signerData');
  const signTransaction = await accountForDeploy.signTransaction({
    from: accountForDeploy.address,
    to: cpadContractAddress,
    gas: 8000000,
    data: signerData,
  });

  if (!signTransaction.rawTransaction) throw new Error('Bad signTransaction');

  console.log('send signerData');

  const signTransactionResult = await web3.eth.sendSignedTransaction(signTransaction.rawTransaction);

  console.log('setSigner ' + signTransactionResult.transactionHash);

  let tokenAddressForSale = '';

  const tokenHolderAccount = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_TOKEN_HOLDER_FOR_TEST);

  switch (setupContracDto.tokenTypeForSale) {
    case 'ERC20': {
      console.log('deploy ERC20');

      tokenAddressForSale = await deployContract(web3, ERC20BIN, ERC20ABI as AbiItem[], accountForDeploy, [
        'FORSALE',
        'FORSALE',
      ]);

      const erc20Contract = new web3.eth.Contract(ERC20ABI as AbiItem[], tokenAddressForSale);

      const decimals = await erc20Contract.methods.decimals().call();

      console.log('decimals ', decimals);

      const tokenAllowance = web3.utils.toBN(100000000000 + '0'.repeat(decimals));

      const claimData = erc20Contract.methods.claim(tokenAllowance).encodeABI();

      console.log('sign claim data');
      const signedClaimTransaction = await tokenHolderAccount.signTransaction({
        from: tokenHolderAccount.address,
        to: tokenAddressForSale,
        gas: 8000000,
        data: claimData,
      });

      if (!signedClaimTransaction.rawTransaction) throw new Error('Bad signedTransaction for claim');

      console.log('send claim data');

      await web3.eth.sendSignedTransaction(signedClaimTransaction.rawTransaction);

      const approveData = erc20Contract.methods.approve(cpadContractAddress, tokenAllowance).encodeABI();

      console.log('get approveData');

      const signedApproveTransaction = await tokenHolderAccount.signTransaction({
        from: tokenHolderAccount.address,
        to: tokenAddressForSale,
        gas: 8000000,
        data: approveData,
      });

      if (!signedApproveTransaction.rawTransaction) throw new Error('Bad signedTransaction for approve');

      console.log('send approveData transaction');

      await web3.eth.sendSignedTransaction(signedApproveTransaction.rawTransaction);

      break;
    }
    case 'ERC721': {
      console.log('deploy ERC721');

      tokenAddressForSale = await deployContract(web3, ERC721BIN, ERC721ABI as AbiItem[], accountForDeploy, [
        'NFTFORSALE',
        'NFTFORSALE',
      ]);

      const erc721Contract = new web3.eth.Contract(ERC721ABI as AbiItem[], tokenAddressForSale);

      const claimData = await erc721Contract.methods.claimNFT(tokenHolderAccount.address).encodeABI();

      for (let i = 0; i < 5; i++) {
        const signedClaimTransaction = await accountForDeploy.signTransaction({
          from: tokenHolderAccount.address,
          to: tokenAddressForSale,
          gas: 8000000,
          data: claimData,
        });

        if (!signedClaimTransaction.rawTransaction) throw new Error('Bad signedTransaction for approve');

        console.log('send claimNftData transaction');

        await web3.eth.sendSignedTransaction(signedClaimTransaction.rawTransaction);
      }

      const setApprovalForAllData = await erc721Contract.methods
        .setApprovalForAll(cpadContractAddress, true)
        .encodeABI();

      const signedApprovalTransaction = await tokenHolderAccount.signTransaction({
        from: tokenHolderAccount.address,
        to: tokenAddressForSale,
        gas: 8000000,
        data: setApprovalForAllData,
      });

      if (!signedApprovalTransaction.rawTransaction) throw new Error('Bad signedTransaction for approve NFT');

      console.log('send approveNftData transaction');

      await web3.eth.sendSignedTransaction(signedApprovalTransaction.rawTransaction);

      break;
    }
  }

  console.log({ projectAddress: cpadContractAddress, tokenAddress: tokenAddressForSale });

  return { projectAddress: cpadContractAddress, tokenAddress: tokenAddressForSale };
};

const deployContract = async (web3: Web3, bin: string, abi: AbiItem[], account: Account, args: Array<string>) => {
  const contract = new web3.eth.Contract(abi);

  const contractData = contract
    .deploy({
      data: bin,
      arguments: args,
    })
    .encodeABI();

  const signedTransaction = await account.signTransaction({
    from: account.address,
    gas: 8000000,
    data: contractData,
  });

  if (!signedTransaction.rawTransaction) throw new Error('Bad signedTransaction');

  const txResult = await web3.eth.sendSignedTransaction(signedTransaction.rawTransaction);

  if (!txResult.contractAddress) throw new Error('tx without contract');

  return txResult.contractAddress;
};

export const mintNfts = async (mintContractDto: MintContractDto) => {
  const chain = await getChain('BSC_TEST');

  const config = getConfig();

  const web3 = new Web3(chain.node);

  const accountForDeploy = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_FOR_DEPLOY);

  const tokenHolderAccount = web3.eth.accounts.privateKeyToAccount(config.PRIVATE_KEY_TOKEN_HOLDER_FOR_TEST);

  const erc721Contract = new web3.eth.Contract(ERC721ABI as AbiItem[], mintContractDto.tokenAddress);

  const claimData = await erc721Contract.methods.claimNFT(tokenHolderAccount.address).encodeABI();

  for (let i = 0; i < 5; i++) {
    const signedClaimTransaction = await accountForDeploy.signTransaction({
      from: tokenHolderAccount.address,
      to: mintContractDto.tokenAddress,
      gas: 8000000,
      data: claimData,
    });

    if (!signedClaimTransaction.rawTransaction) throw new Error('Bad signedTransaction for approve');

    console.log('send claimNftData transaction');

    await web3.eth.sendSignedTransaction(signedClaimTransaction.rawTransaction);
  }

  const setApprovalForAllData = await erc721Contract.methods
    .setApprovalForAll(mintContractDto.projectAddress, true)
    .encodeABI();

  const signedApprovalTransaction = await tokenHolderAccount.signTransaction({
    from: tokenHolderAccount.address,
    to: mintContractDto.tokenAddress,
    gas: 8000000,
    data: setApprovalForAllData,
  });

  if (!signedApprovalTransaction.rawTransaction) throw new Error('Bad signedTransaction for approve NFT');

  console.log('send approveNftData transaction');

  await web3.eth.sendSignedTransaction(signedApprovalTransaction.rawTransaction);
};
