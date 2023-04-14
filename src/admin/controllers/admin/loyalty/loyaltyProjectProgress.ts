import { Controller, Path, Get, Route, Tags, Security, Post } from 'tsoa';

import {
  QuestProjectProgressService,
  questProjectProgressService,
} from '../../../services/loyalty/loyaltyProjectProgress';
import { updateTrendingLoyaltyProjects } from '../../../services/loyalty/loyaltyProjectTrending';
import { writeCreatingDate } from '../../../services/loyalty/writeCreatingDate';

@Route('admin/loyalty-project-progresses')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  private readonly questProjectProgressService: QuestProjectProgressService;
  constructor() {
    super();
    this.questProjectProgressService = questProjectProgressService;
  }
  /**
   * writeCreatingDate
   */
  @Post('/write-creating-date')
  public reWrite() {
    return writeCreatingDate();
  }
  /**
   * writeCreatingDate
   */
  @Post('/update-trending-projects')
  public updateTrendingProjects() {
    return updateTrendingLoyaltyProjects();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return this.questProjectProgressService.getQuestProjectProgresses(projectId);
  }
}
