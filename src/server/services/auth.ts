import * as ethUtil from 'ethereumjs-util';
import { sign } from 'jsonwebtoken';

import { getConfig } from '../config';
import { constants } from '../config/constants';

const { APP_SECRET } = getConfig();

const getAddressFromSignature = (wallet: string, nonce: string, signature: string) => {
  const msgHex = ethUtil.bufferToHex(Buffer.from(constants.jwt.nonceTemplate(wallet, nonce)));

  const msgBuffer = ethUtil.toBuffer(msgHex);
  const msgHash = ethUtil.hashPersonalMessage(msgBuffer);
  const signatureParams = ethUtil.fromRpcSig(signature);
  const publicKey = ethUtil.ecrecover(msgHash, signatureParams.v, signatureParams.r, signatureParams.s);
  const addresBuffer = ethUtil.publicToAddress(publicKey);
  const address = ethUtil.bufferToHex(addresBuffer);
  return address;
};

export const getAuthNonce = async (wallet: string) => {
  return 'a453d108-809c-4724-abaa-e59737bb4e86';
};

export const validSignatureAndGenerateToken = async (wallet: string, signature: string) => {
  const addresFromSignature = getAddressFromSignature(wallet, 'a453d108-809c-4724-abaa-e59737bb4e86', signature);

  if (wallet.toLowerCase() !== addresFromSignature.toLowerCase()) throw new Error('Signature or wallet is not correct');

  return sign({ wallet }, APP_SECRET, { expiresIn: constants.jwt.expiresIn });
};
