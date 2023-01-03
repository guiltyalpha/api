import axios, { AxiosRequestConfig } from 'axios';
import { getRepository, In } from 'typeorm';

import { CheckedTwitterUsers } from '../../db/entity';
import { getConfig } from '../config';
import { constants } from '../constants';
import { UserStatsObject } from '../interfaces';
import { logger } from '../logger';
import {
  getUsernameByTwitterId,
  twitterGetMentionsByQService,
  twitterGetUserTimelineService,
} from '../services/socials/twitter';
import { collectBotometerRequest } from './botometerRequestCounter';

const log = logger(__filename);
const { BOTOMETER_KEY, BOTOMETER_HEADER_HOST } = getConfig();

const checkUserInBotometer = async (mentions, timeline, user): Promise<number> => {
  try {
    await collectBotometerRequest();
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
    return data.cap.universal;
  } catch (error) {
    log.error(error?.response?.data, 'Error botometer api check user');
    return 1;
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

export const sortTwitterUsers = async (newUsers: UserStatsObject[]) => {
  const records = await getRepository(CheckedTwitterUsers).find({
    where: {
      twitterId: In(newUsers.map((user) => user.id)),
    },
  });

  const checkedUsers = records.map((record) => record.twitterId);
  const uncheckedUsers = newUsers.filter((user) => !checkedUsers.includes(user.id));

  return {
    checkedUsers: records,
    uncheckedUsers,
  };
};
