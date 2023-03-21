import { MailService } from '@sendgrid/mail';
import { getConfig } from '../../config';

const { SENDGRID_API_KEY, SENDGRID_EMAIL } = getConfig();
const sendGridClient = new MailService();
sendGridClient.setApiKey(SENDGRID_API_KEY);

class SendGridApiService {
  async sendToken(to: string, token: string, frontendDomain: string, referralCode: string) {
    const msg = {
      to,
      from: SENDGRID_EMAIL, // Use the email address or domain you verified above
      subject: 'Confirm your email address to complete registration',

      html: `<h1>Welcome on AlphaGuilty</h1><p>Please follow the link for <a href="${frontendDomain}verify-email?token=${token}&referral_code=${referralCode}&email=${to}">continue</a> registration flow</p>`,
    };

    return sendGridClient.send(msg);
  }

  async sendEmail(to: string, subject: string, messageHtml: string, message?: string) {
    const msg = {
      to,
      from: SENDGRID_EMAIL, // Use the email address or domain you verified above
      subject,
      html: messageHtml,
    };

    if (message) {
      msg['text'] = message;
    }

    return sendGridClient.send(msg);
  }
}

export const sendGridApiService = new SendGridApiService();
