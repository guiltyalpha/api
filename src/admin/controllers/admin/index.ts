import { Controller, Get, Route } from 'tsoa';

@Route('admin')
export class UsersController extends Controller {
  /**
   * Endpoints for administration api
   */
  @Get()
  public getHealthcheck() {
    return { success: true };
  }
}
