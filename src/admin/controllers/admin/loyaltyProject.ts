import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import { createProject, deleteProject, getProject, updateProject } from '../../services/project/project';
import { getWhitelistCandidates } from '../../services/project/whitelist';

import { CreateProjectDto, UpdateProjectDto } from '../../types/dto/project/LoyaltyProjectDto';

@Route('admin/loyalty-projects')
@Tags('project')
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
  public async updateLoyaltyroject(@Path() projectId: number, @Body() updateProjectDto: UpdateLoyaltyProjectDto) {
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
