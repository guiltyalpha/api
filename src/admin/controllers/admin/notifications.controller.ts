import { Controller, Body, Get, Post, Route, Tags, Security, Put, Path, Delete } from 'tsoa';
import { InternalServerError, InternalServerErrorKeys } from '../../../server/errors';
import { bodyValidator } from '../../helpers/bodyValidator';
import { notificationModel } from '../../../db/models/Notification.model';
import { CreateNotificationDto } from '../../../db/types/interfaces/notifications.types';
import { AdminNotificationsService } from '../../services/notifications.service';

@Route('admin/notifications')
@Tags('notifications')
@Security('jwt')
export class NotificationsController extends Controller {
  @Get()
  public getAll() {
    try {
      return notificationModel.findAll({});
    } catch (e) {
      throw new InternalServerError(InternalServerErrorKeys.Default, 'Error on getting All Notifications');
    }
  }

  @Post()
  public async create(@Body() dto: CreateNotificationDto) {
    const validatedBody = await bodyValidator(CreateNotificationDto, dto);
    return AdminNotificationsService.createAndNotify(validatedBody);
  }

  @Put('{id}')
  public async update(@Path() id: number, @Body() dto: CreateNotificationDto) {
    const validatedBody = await bodyValidator(CreateNotificationDto, dto);
    return AdminNotificationsService.update(id, validatedBody);
  }

  @Delete('{id}')
  public async delete(@Path() id: number) {
    return AdminNotificationsService.deleteNotificaiton(id);
  }
}
