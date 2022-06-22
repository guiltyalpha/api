import { Controller, Get, Route } from 'tsoa';

@Route('login')
export class UsersController extends Controller {
  /**
   * Endpoint for healthcheck
   */
  @Get()
  public getHealthcheck() {
    return { success: true };
  }
}
