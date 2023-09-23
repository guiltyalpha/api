import express from 'express';
import { Logger } from '../helpers';
import { NotificationsServerService } from '../services/notifications.service';
import { authMiddleware } from '../middlewares/authValidating';
const dataDogLogger = new Logger();

export const notifications = express.Router();

notifications.get('/notifications', authMiddleware, async (req, res, next) => {
  try {
    const investorId = req['investorId'] as number;
    const { viewed } = req.query;
    const { page, pageSize } = req.query;
    const notifications = await NotificationsServerService.getNotifications({
      investorId,
      viewed: viewed ? viewed === 'true' : null,
      pagination:
        !page && !pageSize
          ? undefined
          : {
              page: page as unknown as number,
              pageSize: pageSize as unknown as number,
            },
    });
    dataDogLogger.info(req, { response: { notifications } });
    res.send(notifications);
  } catch (err) {
    next(err);
  }
});

notifications.post('/notifications', authMiddleware, async (req, res, next) => {
  try {
    const body = req.body as { IDs: number[] };
    const notifications = await NotificationsServerService.viewNotifications(body.IDs);
    dataDogLogger.info(req, { response: { notifications } });
    res.send(notifications);
  } catch (err) {
    next(err);
  }
});
