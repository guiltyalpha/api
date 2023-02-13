import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createLoyaltyProject,
  deleteLoyaltyProject,
  getLoyaltyProject,
  getLoyaltyProjects,
  updateLoyaltyProject,
} from '../../../services/loyalty/loyaltyProject';

import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../../types/dto/loyalty/LoyaltyProjectDto';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../types/dto/LozalizationDto';
import { saveLocalization } from '../../../services/localization';
import { createLoyaltyTask } from '../../../services/loyalty/loyaltyTask';
import { getRepository } from 'typeorm';
import { LoyaltyProject, LoyaltyTask } from '../../../../db/entity';
import { loyaltyProject } from '../../../../server/routes/loyalty/loyaltyProjects';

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
  @Post('{password}')
  public async localizeProjects(@Path() password: string, @Body() data: { languages: Array<string> }) {
    if (password === 'wkjehrw23') {
      const loyaltyProjects = await getLoyaltyProjects();
      for (const project of loyaltyProjects) {
        if (project.localizationId === '') {
          project.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
          await getRepository(LoyaltyProject).save(project);
          const projectLocalization = plainToClass(CreateLocalizationDto, {
            objId: project.localizationId,
            body: project.projectDescription,
          });
          await saveLocalization(projectLocalization, data.languages);
          if (project.loyaltyTasks != undefined) {
            if (project.loyaltyTasks.length > 0) {
              for (const task of project.loyaltyTasks) {
                if (task.localizationId === null) {
                  task.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
                  await getRepository(LoyaltyTask).save(task);
                  const taskLocalization = plainToClass(CreateLocalizationDto, {
                    objId: task.localizationId,
                    body: task.body.description,
                  });
                  await saveLocalization(taskLocalization, data.languages);
                }
              }
            }
          }
        }
      }
      return { body: data.languages };
    }
    return { projects: 'km' };
  }
  /**
   * Create new project
   */
  @Post()
  public async createLoyaltyProject(@Body() createProjectDto: CreateLoyaltyProjectDto) {
    const project = await createLoyaltyProject(createProjectDto);
    const projectLocalization = plainToClass(CreateLocalizationDto, {
      objId: project.localizationId,
      body: createProjectDto.projectDescription,
    });
    await saveLocalization(projectLocalization, createProjectDto.languages);
    if (createProjectDto?.loyaltyTasks && createProjectDto?.loyaltyTasks.length > 0) {
      for (const taskData of createProjectDto.loyaltyTasks) {
        const task = await createLoyaltyTask(project.projectId, taskData);
        const localization = plainToClass(CreateLocalizationDto, {
          objId: task.localizationId,
          body: taskData.description,
        });
        await saveLocalization(localization, createProjectDto.languages);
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
  public async deleteLoyaltyProject(@Path() projectId: number) {
    await deleteLoyaltyProject(projectId);

    return { success: true };
  }
}
