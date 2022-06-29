import { RequestHandler } from 'express';
import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Middlewares, Security } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares/validating';

import { createProject, deleteProject, getProject, updateProject } from '../../services/project';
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
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateProjectDto))
  public async createProject(@Body() createProjectDto: CreateProjectDto) {
    const projectId = await createProject(createProjectDto);

    return { id: projectId };
  }

  /**
   * Update project by projectId
   */
  @Put('{projectId}')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(UpdateProjectDto))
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
}
