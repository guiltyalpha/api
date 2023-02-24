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
import { saveLocalization } from '../../../services/localization';
import { createLoyaltyTask } from '../../../services/loyalty/loyaltyTask';
import { getRepository } from 'typeorm';
import { LoyaltyTask } from '../../../../db/entity';
import { Localization } from '../../../../db/entity';

@Route('admin/loyalty-project')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectController extends Controller {
  @Get()
  public getLoyaltyProjects() {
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
   * Create localization og existing projects
   */
  @Post('localize/')
  public async localizeProjects(@Body() data: { languages: Array<string> }) {
    const loyaltyProjects = await getLoyaltyProjects();
    for (const project of loyaltyProjects) {
      if (project.localizationId || project.localizationId !== '') {
        const localization = await getRepository(Localization).findOne({ where: { objId: project.localizationId } });
        if (localization != undefined) {
          if (localization.body != undefined) {
            continue;
          }
        }
      }
      project.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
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

      const loyaltyTasks = await getRepository(LoyaltyTask).find({ where: { loyaltyProjectId: project.id } });
      if (loyaltyTasks != undefined) {
        if (loyaltyTasks.length > 0) {
          for (const task of loyaltyTasks) {
            if (task.localizationId || task.localizationId !== '') {
              const localization = await getRepository(Localization).findOne({ where: { objId: task.localizationId } });
              if (localization != undefined) {
                if (localization.body != undefined) {
                  continue;
                }
              }
            }
              task.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
              await getRepository(LoyaltyTask).save(task);
              const localizationDescription = plainToClass(CreateLocalizationDto, {
                objId: task.localizationId,
                body: task.body.description,
                fieldType: 'description',
              });
              await saveLocalization(localizationDescription, data.languages);
            }
          }
        }
      }
    }
  }
  /**
   * Create new project
   */
  @Post()
  public async createLoyaltyProject(@Body() createProjectDto: CreateLoyaltyProjectDto) {
    const project = await createLoyaltyProject(createProjectDto);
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
}
