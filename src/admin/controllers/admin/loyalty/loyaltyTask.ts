import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import { QuestTaskService, questTaskService } from '../../../services/loyalty/loyaltyTask';

import { UpdateLoyaltyTaskDto } from '../../../types/dto/loyalty/LoyaltyTaskDto';
import { CreateQuestTaskDto } from '../../../dto/questTaskBody.dto';

@Route('admin/loyalty-project/:projectId/loyalty-task')
@Tags('loyalty-task')
@Security('jwt')
export class LoyaltyTaskController extends Controller {
  private readonly questTaskService: QuestTaskService;
  constructor() {
    super();
    this.questTaskService = questTaskService;
  }
  /**
   * Get loyaltyTasks by projectId
   */
  @Get()
  public getLoyaltyTasks(@Path() projectId: number) {
    return this.questTaskService.getQuestTasks(projectId);
  }
  /**
   * Get loyaltyTask by projectId and loyaltyTaskId
   */
  @Get('{loyaltyTaskId}')
  public getProjectById(@Path() projectId: number, @Path() loyaltyTaskId: number) {
    return this.questTaskService.getQuestTask(projectId, loyaltyTaskId);
  }

  /**
   * Create new loyaltyTask
   */
  @Post()
  public async createLoyaltyTask(@Path() projectId: number, @Body() createTaskDto: CreateQuestTaskDto) {
    const task = await this.questTaskService.createQuestTask(projectId, createTaskDto);
    return { id: task.taskId };
  }

  /**
   * Update loyaltyTask by loyaltyTaskId and projectId
   */
  @Put('{loyaltyTaskId}')
  public async updateLoyaltyTask(
    @Path() projectId: number,
    @Path() loyaltyTaskId: number,
    @Body() updateLoyaltyTaskDto: UpdateLoyaltyTaskDto,
  ) {
    await this.questTaskService.updateQuestTask(projectId, loyaltyTaskId, updateLoyaltyTaskDto); //TODO Refactor

    return { success: true };
  }

  /**
   * Delete loyaltyTask by loyaltyTaskId
   */
  @Delete('{loyaltyTaskId}')
  public async deleteLoyaltyTask(@Path() projectId: number, @Path() loyaltyTaskId: number) {
    await this.questTaskService.deleteQuestTask(projectId, loyaltyTaskId);

    return { success: true };
  }
}
