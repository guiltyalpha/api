import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createPartnerProject,
  deletePartnerProject,
  getPartnerProject,
  getPartnerProjects,
  updatePartnerProject,
} from '../../../services/loyalty/partnerProject';

import { CreateUpdatePartnerProjectDto } from '../../../types/dto/loyalty/PartnerProjectDto';

@Route('admin/partner-project')
@Tags('partner-project')
@Security('jwt')
export class PartnerProjectController extends Controller {
  @Get()
  public getPartnerProjects() {
    return getPartnerProjects();
  }
  /**
   * Get project by projectId
   */
  @Get('{projectId}')
  public getProjectById(@Path() projectId: number) {
    return getPartnerProject(projectId);
  }

  /**
   * Create new project
   */
  @Post()
  public async createPartnerProject(@Body() createProjectDto: CreateUpdatePartnerProjectDto) {
    const projectId = await createPartnerProject(createProjectDto);

    return { id: projectId };
  }

  /**
   * Update project by projectId
   */
  @Put('{projectId}')
  public async updatePartnerProject(
    @Path() projectId: number,
    @Body() updateProjectDto: CreateUpdatePartnerProjectDto,
  ) {
    await updatePartnerProject(projectId, updateProjectDto);

    return { success: true };
  }

  /**
   * Delete project by projectId
   */
  @Delete('{projectId}')
  public async deletePartnerProject(@Path() projectId: number) {
    await deletePartnerProject(projectId);

    return { success: true };
  }
}
