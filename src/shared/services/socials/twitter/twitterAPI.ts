import { OAuth } from 'oauth';

import { getConfig } from '../../../config';
import { constants } from '../../../constants';

const { TWITTER_CONSUMER_KEY, TWITTER_CALLBACK_URL, TWITTER_CONSUMER_SECRET } = getConfig();

const oauthConsumer = new OAuth(
  constants.twitter.oauthRequest,
  constants.twitter.oauthAccess,
  TWITTER_CONSUMER_KEY,
  TWITTER_CONSUMER_SECRET,
  '1.0A',
  TWITTER_CALLBACK_URL,
  'HMAC-SHA1',
);

export const getOAuthRequestToken = (): Promise<{
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
  results;
}> => {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthRequestToken((error, oauthRequestToken, oauthRequestTokenSecret, results) =>
      error
        ? reject(new Error('Error getting OAuth request token'))
        : resolve({ oauthRequestToken, oauthRequestTokenSecret, results }),
    );
  });
};

export const getOAuthAccessTokenWith = (TwitterEntryDto: {
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
  oauthVerifier: string;
}): Promise<{
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
  results: { user_id: string; screen_name: string };
}> => {
  return new Promise((resolve, reject) => {
    oauthConsumer.getOAuthAccessToken(
      TwitterEntryDto.oauthRequestToken,
      TwitterEntryDto.oauthRequestTokenSecret,
      TwitterEntryDto.oauthVerifier,
      function (error, oauthAccessToken, oauthAccessTokenSecret, results) {
        return error
          ? reject(new Error('Error getting OAuth access token'))
          : resolve({ oauthAccessToken, oauthAccessTokenSecret, results });
      },
    );
  });
};

export const twitterAPIGetFollowersUsername = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<{
  users: any;
  previous_cursor: number;
  previous_cursor_str: string;
  next_cursor: number;
  next_cursor_str: string;
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiFriendsList}?user_id=${userId}&count=200`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetFollowersIds = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<{
  ids: string[];
  previous_cursor: number;
  previous_cursor_str: string;
  next_cursor: number;
  next_cursor_str: string;
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiFriendsIds}?user_id=${userId}&count=5000&stringify_ids=true`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetUserTimeline = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  userId: string,
): Promise<
  {
    id_str: string;
    created_at: string;
    in_reply_to_user_id_str: string;
    in_reply_to_screen_name: string;
    quoted_status_id_str: string;
    entities: {
      user_mentions: {
        id_str: string;
        screen_name: string;
      }[];
    };
    user: { id_str: string };
  }[]
> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiUserTimeline}?user_id=${userId}&count=200&include_rts=true`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetReTweets = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
): Promise<
  {
    user: any;
  }[]
> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiTweetReTweet}/${tweetId}.json?&count=100`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetTweetStatus = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
): Promise<{
  favorite_count: number;
  retweet_count: number;
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiTweetStatus}?id=${tweetId}&trim_user=true`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetTweetLookup = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetsId: string,
): Promise<{
  errors: Error[];
  data: {
    id: string;
    public_metrics: {
      retweet_count: number;
      reply_count: number;
      like_count: number;
      quote_count: number;
    };
  }[];
}> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiTweetData}?ids=${tweetsId}&tweet.fields=public_metrics`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });

export const twitterAPIGetTweetLikesUsers = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
  paginationToken?: string,
): Promise<any> =>
  new Promise((resolve, reject) => {
    let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/liking_users`;
    if (paginationToken) requestUrl += `?pagination_token=${paginationToken}`;
    oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
      if (error || !data) return reject(error);
      resolve(JSON.parse(data.toString()));
    });
  });

export const twitterAPIGetTweetReTweetsUsers = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
  paginationToken?: string,
): Promise<any> =>
  new Promise((resolve, reject) => {
    let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/retweeted_by`;
    if (paginationToken) requestUrl += `?pagination_token=${paginationToken}`;
    oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
      if (error || !data) return reject(error);
      resolve(JSON.parse(data.toString()));
    });
  });

export const twitterAPIGetTweetQuoteReTweetsUsers = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  tweetId: string,
  paginationToken?: string,
): Promise<any> =>
  new Promise((resolve, reject) => {
    let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/quote_tweets?tweet.fields=author_id&max_results=100`;
    if (paginationToken) requestUrl += `&pagination_token=${paginationToken}`;
    oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
      if (error || !data) return reject(error);
      resolve(JSON.parse(data.toString()));
    });
  });

export const twitterAPIGetTweetSearch = (
  oauthAccessToken: string,
  oauthAccessTokenSecret: string,
  accountName: string,
): Promise<any> =>
  new Promise((resolve, reject) => {
    oauthConsumer.get(
      `${constants.twitter.getApiTweetSearch}?q=%40${accountName}&count=100`,
      oauthAccessToken,
      oauthAccessTokenSecret,
      (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      },
    );
  });
