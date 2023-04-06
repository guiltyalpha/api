import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { getWhitelistCandidates } from '../../project/whitelist';
import { questService, QuestService } from './quest.service';
import { CreateQuestProjectDto, UpdateQuestProjectDto } from '../../../dto/QuestProject.dto';

@Route('/v2/admin/project')
@Tags('project')
@Security('jwt')
export class ProjectController extends Controller {
  private readonly questService: QuestService;
  constructor() {
    super();
    this.questService = questService;
  }

  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return this.questService.getQuestProject(projectId);
  }

  /**
   * Create new project
   */
  @Post()
  public async createProject(@Body() createQuestProjectDto: CreateQuestProjectDto) {
    const projectId = await this.questService.createQuestProjectEntity(createQuestProjectDto);

    return { id: projectId };
  }

  /**
   * Update project by projectId
   */
  @Put('{projectId}')
  public async updateProject(@Path() projectId: number, @Body() updateQuestProjectDto: UpdateQuestProjectDto) {
    await this.questService.updateQuestProject(projectId, updateQuestProjectDto);

    return { success: true };
  }

  /**
   * Delete project by projectId
   */
  @Delete('{projectId}')
  public async deleteProject(@Path() projectId: number) {
    await this.questService.deleteQuestProjectEntity(projectId);

    return { success: true };
  }

  /**
   * Get whitelisted candidates by projectId
   */
  @Get('{projectId}/whitelist')
  public getWhitelistedCandidates(@Path() projectId: number) {
    return getWhitelistCandidates(projectId);
  }
}
