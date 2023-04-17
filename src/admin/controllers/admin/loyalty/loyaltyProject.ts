import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import { questService, QuestService } from '../../../services/loyalty/questProject';

import { getLoyaltyProjectRewards, createOrReplaceRewards } from '../../../services/loyalty/rewards';

import { UpdateLoyaltyProjectDto } from '../../../types/dto/loyalty/LoyaltyProjectDto';
import { CreateOrReplaceRewardsDto } from '../../../types/dto/loyalty/LoyaltyProjectRewardDto';
import { plainToClass } from 'class-transformer';
import { CreateLocalizationDto } from '../../../types/dto/LozalizationDto';
import { saveLocalization, getLocalization } from '../../../services/localization';
import { questTaskService, QuestTaskService } from '../../../services/loyalty/questTask';
import { getRepository } from 'typeorm';
import { bodyValidator } from '../../../../server/helpers';
import { QuestProject, QuestTask } from '../../../../db/entity';
import { CreateQuestProjectDto } from '../../../dto/QuestProject.dto';

@Route('admin/loyalty-project')
@Tags('loyalty-project')
@Security('jwt')
export class LoyaltyProjectController extends Controller {
  private readonly questTaskService: QuestTaskService;
  private readonly questService: QuestService;

  constructor() {
    super();
    this.questTaskService = questTaskService;
    this.questService = questService;
  }

  @Get()
  public getLoyaltyProjects() {
    return this.questService.getQuestProjects();
  }
  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return this.questService.getQuestProject(projectId);
  }

  public async LocalizeTask(task: QuestTask, languages: Array<string>) {
    await getRepository(QuestTask).save(task);
    const taskDescriptionLocalization = plainToClass(CreateLocalizationDto, {
      body: task.description,
      fieldType: 'description',
    });
    await saveLocalization(taskDescriptionLocalization, languages);
  }
  /**
   * Create localization og existing projects
   *
   */
  @Post('localize/')
  public async localizeProjects(@Body() data: { languages: Array<string> }) {
    const projects = await this.questService.getQuestProjects();
    for (const project of projects) {
      if (project.localizationId === null) {
        project.localizationId = `${Date.now().toString(36)} - ${Math.random().toString(36).substring(2)}`;
        await getRepository(QuestProject).save(project);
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
        const projectTasks = await getRepository(QuestTask).find({ where: { loyaltyProjectId: project.id } });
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
        const tasks = await getRepository(QuestTask).find({ where: { loyaltyProjectId: project.id } });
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
  public async createLoyaltyProject(@Body() createProjectDto: CreateQuestProjectDto) {
    const validatedBody = await bodyValidator(CreateQuestProjectDto, createProjectDto);
    const project = await this.questService.createQuestProject(validatedBody);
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
    if (createProjectDto?.tasks && createProjectDto?.tasks.length > 0) {
      for (const taskData of createProjectDto.tasks) {
        await this.questTaskService.createQuestTask(project.projectId, taskData);
        const localizationDescription = plainToClass(CreateLocalizationDto, {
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
    await this.questService.updateQuestProject(projectId, updateProjectDto);

    return { success: true };
  }

  /**
   * Delete project by projectId
   */
  @Delete('{projectId}')
  public async removeLoyaltyProject(@Path() projectId: number) {
    await this.questService.deleteQuestProject(projectId);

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
