import { Controller, Get, Route } from 'tsoa';

@Route('healthcheck')
export class healthcheckController extends Controller {
  /**
   * Endpoint for healthcheck
   */
  @Get()
  public getHealthcheck() {
    return { success: true };
  }
}
