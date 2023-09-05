import { Router } from 'express';
import { Logger } from '../../helpers';
import { authMiddleware } from '../../middlewares/authValidating';
import { dtoValidationMiddleware } from '../../middlewares/dtoValidating';
import { CreatePartnerProjectDto } from '../../../db/types/interfaces/loyalty/PartnerProjectDto';
const dataDogLogger = new Logger();

export const project = Router();

project.post(
  '/admin/contracts',
  authMiddleware,
  dtoValidationMiddleware(CreatePartnerProjectDto),
  async (req, res, next) => {
    try {
      res.send(true);
    } catch (error) {
      next(error);
    }
  },
);
