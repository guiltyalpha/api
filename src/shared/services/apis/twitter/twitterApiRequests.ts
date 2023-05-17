import { OAuth } from 'oauth';

import { getConfig } from '../../../config';
import { constants } from '../../../constants';

const { TWITTER_CONSUMER_KEY, TWITTER_CALLBACK_URL, TWITTER_CONSUMER_SECRET } = getConfig();

interface AuthAccessTokenInDto {
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
  oauthVerifier: string;
}

interface AuthAccessTokenOutDto {
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
  results: { user_id: string; screen_name: string };
}
interface AuthRequestTokenOutDto {
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
}

class TwitterApiRequests {
  private oauthConsumer: OAuth;

  constructor() {
    this.oauthConsumer = new OAuth(
      constants.twitter.oauthRequest,
      constants.twitter.oauthAccess,
      TWITTER_CONSUMER_KEY,
      TWITTER_CONSUMER_SECRET,
      '1.0A',
      TWITTER_CALLBACK_URL,
      'HMAC-SHA1',
    );
  }

  fetchAuthRequestToken(): Promise<AuthRequestTokenOutDto> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.getOAuthRequestToken((error, oauthRequestToken, oauthRequestTokenSecret, results) => {
        return error
          ? reject(new Error('Error getting OAuth request token'))
          : resolve({ oauthRequestToken, oauthRequestTokenSecret });
      });
    });
  }

  fetchAuthAccessToken(auth: AuthAccessTokenInDto): Promise<AuthAccessTokenOutDto> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.getOAuthAccessToken(
        auth.oauthRequestToken,
        auth.oauthRequestTokenSecret,
        auth.oauthVerifier,
        function (error, oauthAccessToken, oauthAccessTokenSecret, results) {
          return error
            ? reject(new Error('Error getting OAuth access token'))
            : resolve({ oauthAccessToken, oauthAccessTokenSecret, results });
        },
      );
    });
  }

  fetchFollowersUsername(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    twitterId: string,
  ): Promise<{
    data: {
      id: string;
      name: string;
      username: string;
    }[];
  }> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `https://api.twitter.com/2/users/${twitterId}/following?max_results=200`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }

  fetchFollowersIds(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    twitterId: string,
  ): Promise<{
    data: {
      id: string;
      name: string;
      username: string;
    }[];
  }> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `https://api.twitter.com/2/users/${twitterId}/following?max_results=200`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }

  fetchTimeline(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    twitterId: string,
  ): Promise<
    {
      id_str: string;
      created_at: string;
      quoted_status_id_str: string;
      entities: {
        user_mentions: {
          id_str: string;
          screen_name: string;
        }[];
      };
      user: { id_str: string };
      retweeted: boolean;
      in_reply_to_user_id_str: string;
    }[]
  > {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `${constants.twitter.getApiUserTimeline}?user_id=${twitterId}&count=200&include_rts=true`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }

  fetchReTweets(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    tweetId: string,
  ): Promise<
    {
      user: { id_str: string };
    }[]
  > {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `${constants.twitter.getApiTweetReTweet}/${tweetId}.json?&count=100`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }

  fetchTweetLookup(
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
  }> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `${constants.twitter.getApiTweetData}?ids=${tweetsId}&tweet.fields=public_metrics`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }

  fetchTweetLikesUsers(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    tweetId: string,
    paginationToken?: string,
  ): Promise<{
    data;
    meta;
  }> {
    return new Promise((resolve, reject) => {
      let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/liking_users`;
      if (paginationToken) requestUrl += `?pagination_token=${paginationToken}`;
      this.oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      });
    });
  }

  fetchTweetReTweetUsers(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    tweetId: string,
    paginationToken?: string,
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/retweeted_by`;
      if (paginationToken) requestUrl += `?pagination_token=${paginationToken}`;
      this.oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      });
    });
  }

  fetchTweetQuoteReTweetUsers(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    tweetId: string,
    paginationToken?: string,
  ): Promise<{
    data;
    meta;
  }> {
    return new Promise((resolve, reject) => {
      let requestUrl = `${constants.twitter.getApiTweetData}/${tweetId}/retweeted_by`;
      if (paginationToken) requestUrl += `?pagination_token=${paginationToken}`;
      this.oauthConsumer.get(requestUrl, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
        if (error || !data) return reject(error);
        resolve(JSON.parse(data.toString()));
      });
    });
  }

  fetchTweetSearch(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    accountName: string,
  ): Promise<{
    statuses;
  }> {
    return new Promise((resolve, reject) => {
      this.oauthConsumer.get(
        `${constants.twitter.getApiTweetSearch}?q=%40${accountName}&count=100`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          resolve(JSON.parse(data.toString()));
        },
      );
    });
  }
}

export const twitterApiRequests = new TwitterApiRequests();
