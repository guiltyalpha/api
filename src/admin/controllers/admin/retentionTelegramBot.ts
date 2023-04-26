import { Controller, Get, Route, Tags } from 'tsoa';
import { getTwitterUser, getEmailUser, getPhoneUser } from '../../services/retentionTelegramBot';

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

  @Get('email/{emailAddress}')
  public async getUserByEmailAddress(emailAddress: string) {
    return (await getEmailUser(emailAddress)) ? { registered: true } : { registered: false };
  }

  @Get('phone/{phoneNumber}')
  public async getUserByPhoneNumber(phoneNumber: string) {
    return (await getPhoneUser(phoneNumber)) ? { registered: true } : { registered: false };
  }
}
