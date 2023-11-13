import { Controller, Get, Route } from 'tsoa';

import { getConfig } from '../../../config';
import { taskProgressModel } from '../../../../db/models';

const config = getConfig();

@Route('admin/clear-test-quest')
export class ClearTestQuestController extends Controller {
  @Get()
  public async clearTestQuest() {
    const questId = config.ADMIN_CLEARABLE_QUEST_ID;
    if (questId) {
      await taskProgressModel.deleteByConditions({ loyaltyProjectId: questId });
    }

    return { success: true };
  }
}
