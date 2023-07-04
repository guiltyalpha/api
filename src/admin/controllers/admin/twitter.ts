import { Controller, Route, Tags, Security, Post } from 'tsoa';

import { sendAllCompletedTasksToTwitterService } from '../../services/twitter';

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

  // @Get()
  // public updateNegativeTweetIdValues() {
  //   return updateNegativeTweetIdValues();
  // }
}
