import { MailService } from '@sendgrid/mail';
import { getConfig } from '../../config';

const { SENDGRID_API_KEY, SENDGRID_EMAIL, SENDGRID_EMAIL_TEMPLATE_ID_CONFIRM_REGISTRATION } = getConfig();
const sendGridClient = new MailService();
sendGridClient.setApiKey(SENDGRID_API_KEY);

class SendGridApiService {
  async sendToken(to: string, token: string, frontendDomain: string, referralCode: string) {
    console.log('SENDGRID_EMAIL_TEMPLATE_ID_CONFIRM_REGISTRATION');
    console.log(SENDGRID_EMAIL_TEMPLATE_ID_CONFIRM_REGISTRATION);
    const link = `${frontendDomain}verify-email?token=${token}&referral_code=${referralCode}&email=${to}"`;
    const msg = {
      to,
      from: SENDGRID_EMAIL, // Use the email address or domain you verified above
      templateId: SENDGRID_EMAIL_TEMPLATE_ID_CONFIRM_REGISTRATION,
      dynamicTemplateData: {
        link,
      },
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
