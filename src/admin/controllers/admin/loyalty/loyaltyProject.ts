import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createLoyaltyProject,
  deleteLoyaltyProject,
  getLoyaltyProject,
  getLoyaltyProjects,
  updateLoyaltyProject,
} from '../../../services/loyalty/loyaltyProject';

import { CreateLoyaltyProjectDto, UpdateLoyaltyProjectDto } from '../../../types/dto/loyalty/LoyaltyProjectDto';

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
    const projectId = await createLoyaltyProject(createProjectDto);

    return { id: projectId };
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
