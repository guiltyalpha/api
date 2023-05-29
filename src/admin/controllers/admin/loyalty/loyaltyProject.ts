import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createLoyaltyProject,
  deleteLoyaltyProject,
  getLoyaltyProject,
  getLoyaltyProjects,
  updateLoyaltyProject,
} from '../../../services/loyalty/loyaltyProject';

import { getLoyaltyProjectRewards, createOrReplaceRewards } from '../../../services/loyalty/rewards';

import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../../types/dto/loyalty/LoyaltyProjectDto';
import { CreateOrReplaceRewardsDto } from '../../../types/dto/loyalty/LoyaltyProjectRewardDto';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../types/dto/LozalizationDto';
import { saveLocalization, getLocalization } from '../../../services/localization';
import { createLoyaltyTask } from '../../../services/loyalty/loyaltyTask';
import { getRepository } from 'typeorm';
import { LoyaltyProject, LoyaltyTask } from '../../../../db/entity';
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
    await RewardsEtl.migrateAllMinTokenAmount().catch(console.error);
    await RewardsEtl.migrateAllScoreboardRewards().catch(console.error);
    return getLoyaltyProjects();
  }

  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getLoyaltyProject(projectId);
  }

  public async LocalizeTask(task: LoyaltyTask, languages: Array<string>) {
    if (task.localizationId === null) {
      task.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
      await getRepository(LoyaltyTask).save(task);
      const taskDescriptionLocalization = plainToClass(CreateLocalizationDto, {
        objId: task.localizationId,
        body: task.body.description,
        fieldType: 'description',
      });
      await saveLocalization(taskDescriptionLocalization, languages);
    } else {
      const localizationTask = await getLocalization(task.localizationId, 'uk', 'description');
      if (localizationTask === undefined) {
        const taskDescriptionLocalization = plainToClass(CreateLocalizationDto, {
          objId: task.localizationId,
          body: task.body.description,
          fieldType: 'description',
        });
        await saveLocalization(taskDescriptionLocalization, languages);
      }
    }
  }
  /**
   * Create localization og existing projects
   *
   */
  @Post('localize/')
  public async localizeProjects(@Body() data: { languages: Array<string> }) {
    const projects = await getLoyaltyProjects();
    for (const project of projects) {
      if (project.localizationId === null) {
        project.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
        await getRepository(LoyaltyProject).save(project);
        const projectDescriptionLocalization = plainToClass(CreateLocalizationDto, {
          objId: project.localizationId,
          body: project.projectDescription,
          fieldType: 'projectDescription',
        });
        const shortDescriptionLocalization = plainToClass(CreateLocalizationDto, {
          objId: project.localizationId,
          body: project.shortDescription,
          fieldType: 'shortDescription',
        });
        await saveLocalization(projectDescriptionLocalization, data.languages);
        await saveLocalization(shortDescriptionLocalization, data.languages);
        const projectTasks = await getRepository(LoyaltyTask).find({ where: { loyaltyProjectId: project.id } });
        for (const task of projectTasks) {
          await this.LocalizeTask(task, data.languages);
        }
      } else {
        const localizationProject = await getLocalization(project.localizationId, 'uk', 'projectDescription');
        if (localizationProject === undefined) {
          const projectDescriptionLocalization = plainToClass(CreateLocalizationDto, {
            objId: project.localizationId,
            body: project.projectDescription,
            fieldType: 'projectDescription',
          });
          await saveLocalization(projectDescriptionLocalization, data.languages);
        }
        const localizationShortDescription = await getLocalization(project.localizationId, 'uk', 'shortDescription');
        if (localizationShortDescription === undefined) {
          const shortDescriptionLocalization = plainToClass(CreateLocalizationDto, {
            objId: project.localizationId,
            body: project.shortDescription,
            fieldType: 'shortDescription',
          });
          await saveLocalization(shortDescriptionLocalization, data.languages);
        }
        const tasks = await getRepository(LoyaltyTask).find({ where: { loyaltyProjectId: project.id } });
        for (const task of tasks) {
          await this.LocalizeTask(task, data.languages);
        }
      }
    }
    return { languages: data.languages };
  }

  /**
   * Create new project
   */
  @Post()
  public async createLoyaltyProject(@Body() createProjectDto: CreateLoyaltyProjectDto) {
    const validatedBody = await bodyValidator(CreateLoyaltyProjectDto, createProjectDto);
    const project = await createLoyaltyProject(validatedBody);
    const projectDescriptionLocalization = plainToClass(CreateLocalizationDto, {
      objId: project.localizationId,
      body: createProjectDto.projectDescription,
      fieldType: 'projectDescription',
    });
    const shortDescriptionLocalization = plainToClass(CreateLocalizationDto, {
      objId: project.localizationId,
      body: createProjectDto.shortDescription,
      fieldType: 'shortDescription',
    });
    await saveLocalization(projectDescriptionLocalization, createProjectDto.languages);
    await saveLocalization(shortDescriptionLocalization, createProjectDto.languages);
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
    await updateLoyaltyProject(projectId, updateProjectDto);

    return { success: true };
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
   * Create rewards for project
   */
  @Post('{projectId}/rewards')
  public async createLoyaltyProjectRewards(@Body() rewards: CreateOrReplaceRewardsDto[], @Path() projectId: number) {
    const rewardsResp = await createOrReplaceRewards(projectId, rewards);

    return rewardsResp;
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
    await RewardsEtl.minTokenAmount(projectId).catch(console.error);
    await RewardsEtl.scoreboardRewards(projectId).catch(console.error);
    return await getLoyaltyProject(projectId);
  }

  @Get('{projectId}/questProgressRestore')
  public async questProgressRestore(@Path() projectId: number) {
    const errors: any[] = [];
    await progressesRestore.restoreTaskProgress(projectId).catch((e: any) => errors.push(e.message));
    await progressesRestore.restoreQuestProgress(projectId).catch((e: any) => errors.push(e.message));
    return errors.length ? { errors } : { success: true };
  }
}
