import axios, { AxiosRequestConfig } from 'axios';
import { getRepository, In } from 'typeorm';

import { CheckedTwitterUsers } from '../../db/entity';
import { collectBotometerRequest } from '../../server/services/botometerRequestCounter';
import { getConfig } from '../config';
import { constants } from '../constants';
import { logger } from '../logger';
import {
  getUsernameByTwitterId,
  twitterGetMentionsByQService,
  twitterGetUserTimelineService,
} from '../services/socials/twitter';

const log = logger(__filename);
const { BOTOMETER_KEY, BOTOMETER_HEADER_HOST } = getConfig();

const checkUserInBotometer = async (mentions, timeline, user): Promise<number> => {
  try {
    const options: AxiosRequestConfig = {
      method: 'POST',
      url: constants.botometer.checkUrl,
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': BOTOMETER_KEY,
        'X-RapidAPI-Host': BOTOMETER_HEADER_HOST,
      },
      data: {
        mentions,
        timeline,
        user,
      },
    };
    const { data } = await axios.request(options);
    collectBotometerRequest();
    return data.cap.universal;
  } catch (error) {
    log.error(error?.response?.data, 'Error botometer api check user');
    throw new Error('Error botometer api check user');
  }
};

export const getUserIsBotScore = async (wallet: string, twitterId: string, twitterUsername: string | undefined) => {
  const checkedStats = await getRepository(CheckedTwitterUsers).findOne({ where: { twitterId } });
  if (checkedStats) return checkedStats;

  if (!twitterUsername) {
    twitterUsername = await getUsernameByTwitterId(twitterId);
  }

  const usersMentions = await twitterGetMentionsByQService(wallet, twitterUsername);
  const usersTimeline = await twitterGetUserTimelineService(wallet, twitterId);

  const checkedUserCap = await checkUserInBotometer(usersMentions, usersTimeline, {
    id_str: twitterId,
    screen_name: twitterUsername,
  });

  const checkedTwitterUsers = new CheckedTwitterUsers();
  checkedTwitterUsers.twitterId = twitterId;
  checkedTwitterUsers.score = Number(checkedUserCap.toFixed(3));

  await getRepository(CheckedTwitterUsers).save(checkedTwitterUsers);
  return checkedTwitterUsers;
};

export const sortTwitterUsers = async (users) => {
  const records = await getRepository(CheckedTwitterUsers).find({
    where: {
      twitterId: In(users.map((user) => user.id)),
    },
  });

  const checkedUsers = records.map((record) => record.twitterId);
  const uncheckedUsers = users.filter((user) => !checkedUsers.includes(user.id));

  return {
    checkedUsers: records,
    uncheckedUsers,
  };
};
