import axios from 'axios';
import { google } from 'googleapis';

import { getConfig } from '../../../config';

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL } = getConfig();

const oauth2Client = new google.auth.OAuth2(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL);

class GoogleApiService {
  getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/userinfo.email',
    ];

    return {
      authorizationUrl: oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: scopes, // If you only need one scope you can pass it as string
      }),
    };
  }

  async fetchAccessTokenAndUser(code: string) {
    const { tokens } = await oauth2Client.getToken(code);

    const googleUser = await axios
      .get(`https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${tokens.access_token}`, {
        headers: {
          Authorization: `Bearer ${tokens.id_token}`,
        },
      })
      .then((res) => res.data)
      .catch((error) => {
        throw new Error(error.message);
      });

    return googleUser;
  }
}

export const googleApiService = new GoogleApiService();
