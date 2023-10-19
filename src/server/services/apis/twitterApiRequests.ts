import { OAuth } from 'oauth';

import { getConfig } from '../../config';
import { constants } from '../../config/constants';
import { UnauthorizedError, UnauthorizedErrorKeys } from '../../errors';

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
          ? reject(new UnauthorizedError(UnauthorizedErrorKeys.OAuthError, 'Error getting OAuth request token'))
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
            ? reject(new UnauthorizedError(UnauthorizedErrorKeys.OAuthError, 'Error getting OAuth access token'))
            : resolve({ oauthAccessToken, oauthAccessTokenSecret, results });
        },
      );
    });
  }

  fetchFollowers(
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
      let allFollowers: any = [];

      const getFollowers = (nextToken?: string) => {
        let url = `https://api.twitter.com/2/users/${twitterId}/following?max_results=1000`;

        if (nextToken) {
          url += `&pagination_token=${nextToken}`;
        }

        this.oauthConsumer.get(url, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
          if (error || !data) return reject(error);

          const followersResponse = JSON.parse(data.toString());
          const followers = followersResponse.data;

          allFollowers = allFollowers.concat(followers);

          if (followersResponse.meta.next_token) {
            getFollowers(followersResponse.meta.next_token);
          } else {
            resolve({ data: allFollowers });
          }
        });
      };

      getFollowers();
    });
  }

<<<<<<< HEAD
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
        `https://api.twitter.com/2/users/${twitterId}/tweets?tweet.fields=created_at,entities,referenced_tweets`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);

          const result = JSON.parse(data.toString());
          try {
            const timeline = result.data.map((tweet) => ({
              id_str: tweet.id,
              created_at: tweet.created_at,
              quoted_status_id_str: tweet.referenced_tweets?.[0]?.id,
              entities: {
                user_mentions:
                  tweet.entities?.mentions?.map((mention) => ({
                    id_str: mention.id,
                    screen_name: mention.username,
                  })) || [],
              },
              user: { id_str: tweet.author_id },
              retweeted: tweet.referenced_tweets?.some((rt) => rt.type === 'retweeted'),
              in_reply_to_user_id_str: tweet.in_reply_to_user_id || '',
            }));
            resolve(timeline);
          } catch (e) {
            console.log(`Failed while doing fetchTimeline: ${e}`);
          }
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
        `https://api.twitter.com/2/tweets/${tweetId}/retweeted_by`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          const result = JSON.parse(data.toString());
          const retweets = result.data.map((retweet) => ({
            user: { id_str: retweet.id },
          }));
          resolve(retweets);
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
        `https://api.twitter.com/2/tweets/search/recent?query=${accountName}&max_results=100`,
        oauthAccessToken,
        oauthAccessTokenSecret,
        (error, data, res) => {
          if (error || !data) return reject(error);
          const result = JSON.parse(data.toString());

          resolve({ statuses: result.data });
        },
      );
    });
  }
=======
  fetchTwitterIdByUsername(
    oauthAccessToken: string,
    oauthAccessTokenSecret: string,
    username: string,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = `https://api.twitter.com/2/users/by/username/${username}`;

      this.oauthConsumer.get(url, oauthAccessToken, oauthAccessTokenSecret, (error, data, res) => {
        if (error || !data) return reject(error);

        const userId: string = JSON.parse(data as string).data.id;
        resolve(userId);
      });
    });
  }
>>>>>>> 5c618982 (Use user tokens if twitter user exists)
}

export const twitterApiRequests = new TwitterApiRequests();
