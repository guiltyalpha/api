import { Controller, Path, Body, Get, Post, Put, Delete, Route, Tags, Security } from 'tsoa';

import {
  createSocialTask,
  deleteSocialTask,
  getSocialTasks,
  updateSocialTask,
} from '../../services/project/socialTask';
import { CreateSocialTaskDto, UpdateSocialTaskDto } from '../../../db/types/interfaces/project/SocialTaskDto';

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
  public async createSocialTaskByProjectId(
    @Path() projectId: number,
    @Body() createSocialTaskDto: CreateSocialTaskDto,
  ) {
    const socialTaskId = await createSocialTask(projectId, createSocialTaskDto);
    return { id: socialTaskId };
  }

  /**
   * Update socialtasks by socialTaskId
   */
  @Put('{socialTaskId}')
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
