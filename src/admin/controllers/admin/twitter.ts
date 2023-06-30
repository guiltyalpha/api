import { Controller, Route, Tags, Security, Post, Get } from 'tsoa';

import { sendAllCompletedTasksToTwitterService, updateNegativeTweetIdValues } from '../../services/twitter';

@Route('admin/twitter')
@Tags('twitter')
@Security('jwt')
export class TwitterController extends Controller {
  /**
   * get all tokens
   */
  @Post()
  public sendAllCompletedTasksToTwitterService() {
    return sendAllCompletedTasksToTwitterService();
  }

  @Get()
  public updateNegativeTweetIdValues() {
    return updateNegativeTweetIdValues();
  }
}
