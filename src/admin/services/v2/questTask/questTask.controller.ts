import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { QuestTaskService, questTaskService } from './questTask.service';
import { CreateQuestTaskDto } from '../../../dto/questTaskBody.dto';

@Route('/v2/admin/loyalty-project/:projectId/loyalty-task')
@Tags('loyalty-task')
@Security('jwt')
export class QuestTaskController extends Controller {
  private readonly questTaskService: QuestTaskService;
  constructor() {
    super();
    this.questTaskService = questTaskService;
  }

  /**
   * Get loyaltyTasks by projectId
   */
  @Get()
  public getQuestTasks(@Path() projectId: number) {
    return this.questTaskService.getQuestTasks(projectId);
    // return getLoyaltyTasks(projectId);
  }
  /**
   * Get loyaltyTask by projectId and loyaltyTaskId
   */
  @Get('{questTaskId}')
  public getProjectById(@Path() projectId: number, @Path() loyaltyTaskId: number) {
    return this.questTaskService.getQuestTask(projectId, loyaltyTaskId);
  }

  /**
   * Create new questTask
   */
  @Post()
  public async createQuestTask(@Path() projectId: number, @Body() createTaskDto: CreateQuestTaskDto) {
    const task = await this.questTaskService.createQuestTask(projectId, createTaskDto);
    return { id: task.taskId };
  }

  /**
   * Update loyaltyTask by loyaltyTaskId and projectId
   */
  @Put('{questTaskId}')
  public async updateLoyaltyTask(
    @Path() projectId: number,
    @Path() questTaskId: number,
    @Body() updateQuestTaskDto: CreateQuestTaskDto,
  ) {
    await this.questTaskService.updateQuestTask(projectId, questTaskId, updateQuestTaskDto);

    return { success: true };
  }

  /**
   * Delete loyaltyTask by loyaltyTaskId
   */
  @Delete('{questTaskId}')
  public async deleteQuestTask(@Path() projectId: number, @Path() questTaskId: number) {
    await this.questTaskService.deleteQuestTask(projectId, questTaskId);

    return { success: true };
  }
}
