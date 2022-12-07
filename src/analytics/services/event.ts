import _ from 'lodash';
import { getRepository } from 'typeorm';

import { AnalyticsEvent } from './../../db/entity/AnalyticsEvent';
import { BrowserData } from './../../db/entity/BrowserData';
import { PersonalData } from './../../db/entity/PersonalData';

import { RequestAnalyticsEventDto } from '../types/dto/AnalyticsEventDto';

const PERSONAL_DATA_UPDATING_TYPE = [
  'Wallet Connect',
  'Email Subscription',
  'Push Notification Subs',
  'Wallet Connect click - Init',
  'Wallet Connect - done',
  'Wallet Verify click - Init',
  'Wallet Verify - done',
];

export const setEvent = async (requestData: RequestAnalyticsEventDto): Promise<boolean> => {
  try {
    const eventData = dataToAlanlyticsEvent(requestData);
    eventData.browserData = await processBrowserData(requestData);
    if (PERSONAL_DATA_UPDATING_TYPE.includes(requestData.type)) {
      eventData.personalData = await processPersonalData(requestData);
    }
    await getRepository(AnalyticsEvent).save(eventData);

    return true;
  } catch (err) {
    console.log(err);
    return false;
  }
};

const processBrowserData = async (requestData: RequestAnalyticsEventDto) => {
  let browserDataObj = await getRepository(BrowserData).findOne({
    select: ['id', 'cookie_ag', 'ip_address', 'lang', 'timezone', 'country', 'user_agent'],
    where: { cookie_ag: requestData.cookieAG },
  });
  const browserFormedData = dataToBrowserData(requestData);

  if (!browserDataObj) {
    browserDataObj = await getRepository(BrowserData).save(browserFormedData);
  } else {
    browserFormedData.id = browserDataObj.id;
    if (!_.isEqual(browserFormedData, browserDataObj)) {
      browserDataObj = await getRepository(BrowserData).save(browserFormedData);
    }
  }
  return browserDataObj;
};

const processPersonalData = async (requestData: RequestAnalyticsEventDto) => {
  let personalDataObj = await getRepository(PersonalData).findOne({
    where: { cookie_ag: requestData.cookieAG },
  });
  const personalFormedData = dataToPersonalData(requestData);

  if (personalDataObj) {
    personalFormedData.id = personalDataObj.id;
  }
  personalDataObj = await getRepository(PersonalData).save(personalFormedData);
  return personalDataObj;
};

const dataToAlanlyticsEvent = (requestData: RequestAnalyticsEventDto) => {
  const event = new AnalyticsEvent();

  event.type = requestData.type;
  event.cookie_ag = requestData.cookieAG;
  event.cookie_ga = requestData.cookieGA;
  event.from_address = requestData.fromAddress;
  event.current_page = requestData.currentPageName || null;
  event.previous_page = requestData.previousPage || null;

  return event;
};

const dataToBrowserData = (requestData: RequestAnalyticsEventDto) => {
  const browserData = new BrowserData();

  browserData.cookie_ag = requestData.cookieAG;
  browserData.ip_address = requestData.ipAddress;
  browserData.lang = requestData.lang;
  browserData.timezone = requestData.timezone;
  browserData.country = requestData.country;
  browserData.user_agent = requestData.userAgent;

  return browserData;
};

const dataToPersonalData = (requestData: RequestAnalyticsEventDto) => {
  const personalData = new PersonalData();

  personalData.cookie_ag = requestData.cookieAG;
  personalData.wallet_type = requestData.walletType;
  personalData.wallet_connected = requestData.walletConnected;
  personalData.wallet_verifyed = requestData.walletVerifyed;
  if (requestData.walletAddress) personalData.wallet_address = requestData.walletAddress;
  if (requestData.email) personalData.email = requestData.email;
  personalData.push_notofocation_id = requestData.pushNotofocationId;
  return personalData;
};
