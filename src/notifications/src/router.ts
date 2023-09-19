import { Router } from 'express';
import { NotificationsService } from './services/notifications.service';

export const router = Router();

router.post('/notify', async (req, res) => {
  try {
    const body = req.body as NotificationsService.INotifyUser;
    await NotificationsService.notificationService.notifyUser(body);
    return res.status(200).send({
      message: 'Notification sent',
    });
  } catch (e) {
    res.send(500).send({
      message: e.message,
    });
  }
});
