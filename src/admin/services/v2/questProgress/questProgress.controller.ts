import { Controller, Get, Path, Post, Route, Security, Tags } from 'tsoa';
import { questProjectProgressService, QuestProjectProgressService } from './questProjectProgress.service';
import { writeCreatingDate } from './writeCreatingDate.service';
import { updateTrendingQuestProjects } from '../quest/questProjectTrending.service';

@Route('admin/quest-project-progresses')
@Tags('quest-project')
@Security('jwt')
export class LoyaltyProjectProgressesController extends Controller {
  private readonly questProgressService: QuestProjectProgressService;
  constructor() {
    super();
    this.questProgressService = questProjectProgressService;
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
    return updateTrendingQuestProjects();
  }
  /**
   * Get progress info by project
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return this.questProgressService.getQuestProjectProgresses(projectId);
  }
}
