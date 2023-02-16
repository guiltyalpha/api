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
   * Create new project
   */
  @Post()
  public async createLoyaltyProject(@Body() createProjectDto: CreateLoyaltyProjectDto) {
    const project = await createLoyaltyProject(createProjectDto);

    return project;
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
