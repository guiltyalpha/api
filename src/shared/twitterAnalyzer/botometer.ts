import axios, { AxiosRequestConfig } from 'axios';
import { getRepository, In } from 'typeorm';

import { CheckedTwitterUsers } from '../../db/entity';
import { getConfig } from '../config';
import { constants } from '../constants';
import { twitterGetMentionsByQService, twitterGetUserTimelineService } from '../services/socials/twitter';

const { BOTOMETER_KEY, BOTOMETER_HEADER_HOST } = getConfig();

const checkUserInBotometer = async (mentions, timeline, user): Promise<number> => {
  try {
    const options: AxiosRequestConfig = {
      method: 'POST',
      url: 'https://botometer-pro.p.rapidapi.com/4/check_account',
      headers: {
        'content-type': 'application/json',
        'X-RapidAPI-Key': '9c3518290cmsh8ea4c0c15ad11aep1bf224jsnffe235773b9c',
        'X-RapidAPI-Host': 'botometer-pro.p.rapidapi.com',
      },
      data: {
        mentions,
        timeline,
        user,
      },
    };
    // const { data } = await axios.post(constants.botometer.checkUrl, {
    //   headers: {
    //     'content-type': 'application/json',
    //     'X-RapidAPI-Key': BOTOMETER_KEY,
    //     'X-RapidAPI-Host': BOTOMETER_HEADER_HOST,
    //   },
    //   data: {
    //     mentions,
    //     timeline,
    //     user,
    //   },
    // });
    const { data } = await axios.request(options);
    return data.cap.universal;
  } catch (error) {
    console.error(error?.response?.data, 'Error botometer api check user');
    throw new Error('Error botometer api check user');
  }
};

export const getUserIsBotScore = async (wallet: string, twitterId: string, twitterUsername: string) => {
  const checkedStats = await getRepository(CheckedTwitterUsers).findOne({ where: { twitterId } });
  if (checkedStats) return checkedStats.score;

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
  return checkedTwitterUsers.score;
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

const getPointsPerActivity = (points: number, cap: number) => {
  if (cap < 0.75) return points;
  // suggestion: if result like 0.51252312312 -> round to 0.51 or 0.5125 or ...
  return points - points * cap;
};
