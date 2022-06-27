import { Controller, Body, Post, Route, Tags, Security, Get } from 'tsoa';

import { getEmails, saveEmails } from '../../services/email';

@Route('admin/email')
@Tags('email')
@Security('jwt')
export class EmailController extends Controller {
  /**
   * Get emails
   */
  @Get()
  public async getEmails() {
    return getEmails();
  }

  /**
   * Save emails
   */
  @Post()
  public async saveEmails(@Body() emails: string[]) {
    return saveEmails(emails);
  }
}
