import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createLoyaltyProject,
  deleteLoyaltyProject,
  getLoyaltyProject,
  getLoyaltyProjects,
  updateLoyaltyProject,
} from '../../../services/loyalty/loyaltyProject';

import { getLoyaltyProjectRewards } from '../../../services/loyalty/rewards';

import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../../types/dto/loyalty/LoyaltyProjectDto';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../types/dto/LozalizationDto';
import { saveLocalization } from '../../../services/localization';
import { createLoyaltyTask } from '../../../services/loyalty/loyaltyTask';
import { bodyValidator } from '../../../helpers/bodyValidator';
import { RewardsEtl } from '../../../../db/etl/rewards.etl';
import { progressesRestore } from '../../../../db/restore/progresses.restore';

@Route('admin/loyalty-project')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectController extends Controller {
  @Get()
  public getLoyaltyProjects() {
    return getLoyaltyProjects();
  }

  @Get('migrate-rewards')
  public async migrateRewardsByProjectId() {
    await RewardsEtl.fixScoreboardRewards().catch(console.error);
    return getLoyaltyProjects();
  }

  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProject(projectId);
  }

  /**
   * Create new project
   */
  @Post()
  public async createLoyaltyProject(@Body() createProjectDto: CreateLoyaltyProjectDto) {
    const validatedBody = await bodyValidator(CreateLoyaltyProjectDto, createProjectDto);
    const project = await createLoyaltyProject(validatedBody);
    if (createProjectDto?.loyaltyTasks && createProjectDto?.loyaltyTasks.length > 0) {
      for (const taskData of createProjectDto.loyaltyTasks) {
        const task = await createLoyaltyTask(project.projectId, taskData);
        const localizationDescription = plainToClass(CreateLocalizationDto, {
          objId: task.localizationId,
          body: taskData.description,
          fieldType: 'description',
        });
        await saveLocalization(localizationDescription, createProjectDto.languages);
      }
    }
    return { id: project.projectId };
  }

  /**
   * Update project by projectId
   */
  @Put('{projectId}')
  public async updateLoyaltyProject(@Path() projectId: number, @Body() updateProjectDto: UpdateLoyaltyProjectDto) {
    const message = await updateLoyaltyProject(projectId, updateProjectDto);

    return { success: true, message };
  }

  /**
   * Delete project by projectId
   */
  @Delete('{projectId}')
  public async removeLoyaltyProject(@Path() projectId: number) {
    await deleteLoyaltyProject(projectId);

    return { success: true };
  }
  /**
   * Get rewards for project
   */
  @Get('{projectId}/rewards')
  public async getLoyaltyProjectRewards(@Path() projectId: number) {
    const rewardsResp = await getLoyaltyProjectRewards(projectId);

    return rewardsResp;
  }

  @Get('{projectId}/migrate-reward')
  public async migrateRewards(@Path() projectId: number) {
    await RewardsEtl.fixScoreboardRewardsById(projectId).catch(console.error);
    return await getLoyaltyProject(projectId);
  }

  @Get('{projectId}/questProgressRestore')
  public async questProgressRestore(@Path() projectId: number) {
    const errors: any[] = [];
    await progressesRestore.restoreQuestProgress(projectId).catch((e: any) => errors.push(e.message));
    return errors.length ? { errors } : { success: true };
  }
}
