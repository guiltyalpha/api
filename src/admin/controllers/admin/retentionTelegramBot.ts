import { Controller, Get, Route, Tags } from 'tsoa';
import { getTwitterUser, getGoogleUser } from '../../services/retentionTelegramBot';

@Route('admin/is-registered/')
@Tags('is-registered-by-login-method')
export class IsRegisteredByLoginMethod extends Controller {
  /**
   * Get info whether user is registered
   **/
  @Get('twitter/{twitterUsername}')
  public async getUserByTwitterUsername(twitterUsername: string) {
    return (await getTwitterUser(twitterUsername)) ? { registered: true } : { registered: false };
  }

  @Get('google/{googleUsername}')
  public async getUserByGoogleUsername(googleUsername: string) {
    return (await getGoogleUser(googleUsername)) ? { registered: true } : { registered: false };
  }
}
