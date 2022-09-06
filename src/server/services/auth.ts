import * as ethUtil from 'ethereumjs-util';
import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';
import { constants } from '../config/constants';
import { createInvestor, getInvestor, updateInvestorsNonce } from './investor';

const { APP_SECRET } = getConfig();

const getAddressFromSignature = (nonce: string, signature: string) => {
  const msgHex = ethUtil.bufferToHex(Buffer.from(nonce));

  const msgBuffer = ethUtil.toBuffer(msgHex);
  const msgHash = ethUtil.hashPersonalMessage(msgBuffer);
  const signatureParams = ethUtil.fromRpcSig(signature);
  const publicKey = ethUtil.ecrecover(msgHash, signatureParams.v, signatureParams.r, signatureParams.s);
  const addresBuffer = ethUtil.publicToAddress(publicKey);
  const address = ethUtil.bufferToHex(addresBuffer);
  return address;
};

export const getAuthNonce = async (wallet: string) => {
  let investor = await getInvestor(wallet);

  if (!investor) {
    investor = await createInvestor(wallet);
    return investor.nonce;
  }

  const updatedInvestor = await updateInvestorsNonce(investor);
  return updatedInvestor.nonce;
};

export const validSignatureAndGenerateToken = async (wallet: string, signature: string) => {
  const investor = await getInvestor(wallet);
  if (!investor) throw new Error(`Investor doesn't esist`);

  const addresFromSignature = getAddressFromSignature(investor.nonce, signature);

  if (wallet.toLowerCase() !== addresFromSignature.toLowerCase()) throw new Error('Signature or wallet is not correct');

  await updateInvestorsNonce(investor);
  const token = sign({ wallet }, APP_SECRET, { expiresIn: '1m' });
  // const token = sign({ wallet }, APP_SECRET, { expiresIn: constants.jwt.expiresIn });

  return token;
};
