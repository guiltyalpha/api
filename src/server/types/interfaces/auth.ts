export interface TwitterOAuthRequestToken {
  oauthRequestToken: string;
  oauthRequestTokenSecret: string;
  results: string;
}

export interface TwitterAuthorizedResponse {
  oauthAccessToken: string;
  oauthAccessTokenSecret: string;
  results: {
    user_id: string;
    screen_name: string;
  };
}
