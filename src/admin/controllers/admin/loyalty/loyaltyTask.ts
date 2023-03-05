import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';
import {
  createLoyaltyTask,
  deleteLoyaltyTask,
  getLoyaltyTask,
  getLoyaltyTasks,
  updateLoyaltyTask,
} from '../../../services/loyalty/loyaltyTask';

import { CreateLoyaltyTaskDto, UpdateLoyaltyTaskDto } from '../../../types/dto/loyalty/LoyaltyTaskDto';
import { saveLocalization } from '../../../services/localization';
import { create } from 'domain';
import { CreateLocalizationDto } from '../../../types/dto/LozalizationDto';
import { plainToClass } from 'class-transformer';
import { CreateEmailLoyaltyTaskDto } from '../../../types/dto/loyalty/loyaltyTasks/suggestions';
import { getOnboardingTasks } from '../../../../server/services/loyalty/loyaltyTask/onboardingTasks';

@Route('admin/loyalty-project/:projectId/loyalty-task')
@Tags('loyalty-task')
@Security('jwt')
export class LoyaltyTaskController extends Controller {
  /**
   * Get loyaltyTasks by projectId
   */
  @Get()
  public getLoyaltyTasks(@Path() projectId: number) {
    return getLoyaltyTasks(projectId);
  }
  /**
   * Get loyaltyTask by projectId and loyaltyTaskId
   */
  @Get('{loyaltyTaskId}')
  public getProjectById(@Path() projectId: number, @Path() loyaltyTaskId: number) {
    return getLoyaltyTask(projectId, loyaltyTaskId);
  }

  /**
   * Create new loyaltyTask
   */
  @Post()
  public async createLoyaltyTask(@Path() projectId: number, @Body() createTaskDto: CreateLoyaltyTaskDto) {
    const task = await createLoyaltyTask(projectId, createTaskDto);
    if (task.localizationId != null) {
      const localization = plainToClass(CreateLocalizationDto, {
        objId: task.localizationId,
        body: createTaskDto.description,
        fieldType: 'description',
      });
      await saveLocalization(localization, createTaskDto.languages);
    }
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
    await updateLoyaltyTask(projectId, loyaltyTaskId, updateLoyaltyTaskDto);

    return { success: true };
  }

  /**
   * Delete loyaltyTask by loyaltyTaskId
   */
  @Delete('{loyaltyTaskId}')
  public async deleteLoyaltyTask(@Path() projectId: number, @Path() loyaltyTaskId: number) {
    await deleteLoyaltyTask(projectId, loyaltyTaskId);

    return { success: true };
  }
}
