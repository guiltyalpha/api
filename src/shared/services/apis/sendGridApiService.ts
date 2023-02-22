import { MailService } from '@sendgrid/mail';
import { getConfig } from '../../config';

const { SENDGRID_API_KEY, APP_HOST } = getConfig();
const sendGridClient = new MailService();
sendGridClient.setApiKey(SENDGRID_API_KEY);

class SendGridApiService {
  async sendEmail(to: string, token: string) {
    const msg = {
      to,
      from: 'andrii.smahin@masterofcode.com', // Use the email address or domain you verified above
      subject: 'Sending with Twilio SendGrid is Fun',
      text: 'and easy to do anywhere, even with Node.js',
      html: `<h1>Welcome on AlphaGuilty</h1><p>Please follow the link for <a href="${APP_HOST}/entry/verify-email/${token}">continue</a> registrtioon flow</p>`,
    };

    return sendGridClient.send(msg);
  }
}

export const sendGridApiService = new SendGridApiService();
