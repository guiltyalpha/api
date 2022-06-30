import { RequestHandler } from 'express';
import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Middlewares, Security } from 'tsoa';
import { bodyValidatingMidlleware } from '../../middlewares/validating';

import { createSocialTask, deleteSocialTask, getSocialTasks, updateSocialTask } from '../../services/project';
import { CreateSocialTaskDto, UpdateSocialTaskDto } from '../../types/dto/project/SocialTaskDto';

@Route('admin/project/:projectId/socialtask')
@Tags('socialtask')
@Security('jwt')
export class SocialTaskController extends Controller {
  /**
   * Get socialtasks by projectId
   */
  @Get()
  public getSocialTasksByProjectId(@Path() projectId: number) {
    return getSocialTasks(projectId);
  }

  /**
   * Create new socialtasks for whitelisted project
   */
  @Post()
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(CreateSocialTaskDto))
  public async createSocialTaskByProjectId(
    @Path() projectId: number,
    @Body() createSocialTaskDto: CreateSocialTaskDto,
  ) {
    await createSocialTask(projectId, createSocialTaskDto);
    return { success: true };
  }

  /**
   * Update socialtasks by socialTaskId
   */
  @Put('{socialTaskId}')
  @Middlewares<RequestHandler>(bodyValidatingMidlleware(UpdateSocialTaskDto))
  public async updateSocialTaskByProjectId(
    @Path() projectId: number,
    @Path() socialTaskId: number,
    @Body() updateSocialTaskDto: UpdateSocialTaskDto,
  ) {
    await updateSocialTask(projectId, socialTaskId, updateSocialTaskDto);

    return { success: true };
  }

  /**
   * Delete socialtasks by socialTaskId
   */
  @Delete('{socialTaskId}')
  public async deleteSocialTask(@Path() projectId: number, @Path() socialTaskId: number) {
    await deleteSocialTask(projectId, socialTaskId);

    return { success: true };
  }
}
