import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createProject,
  deleteProject,
  getProject,
  getWhitelistCandidates,
  updateProject,
} from '../../services/project';
import { CreateProjectDto, UpdateProjectDto } from '../../types/dto/project/ProjectDto';

@Route('admin/project')
@Tags('project')
@Security('jwt')
export class ProjectController extends Controller {
  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getProject(projectId);
  }

  /**
   * Create new project
   */
  @Post()
  public async createProject(@Body() createProjectDto: CreateProjectDto) {
    const projectId = await createProject(createProjectDto);

    return { id: projectId };
  }

  /**
   * Update project by projectId
   */
  @Put('{projectId}')
  public async updateProject(@Path() projectId: number, @Body() updateProjectDto: UpdateProjectDto) {
    await updateProject(projectId, updateProjectDto);

    return { success: true };
  }

  /**
   * Delete project by projectId
   */
  @Delete('{projectId}')
  public async deleteProject(@Path() projectId: number) {
    await deleteProject(projectId);

    return { success: true };
  }

  /**
   * Get whitelisted candidates by projectId
   */
  @Get('{projectId}/whitelist')
  public getWhitelistedCandidates(@Path() projectId: number) {
    return getWhitelistCandidates(projectId);
  }
}
