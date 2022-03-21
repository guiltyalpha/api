import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';
import { getEmails } from '../services/email';

import { saveImage } from '../services/image';
import {
  createHeroSection,
  createProject,
  deleteProject,
  deployProject,
  getProject,
  updateProject,
} from '../services/project';
import { CreateProjectDto } from '../types/dto/CreateProjectDto';
import { HeroSectionDto } from '../types/dto/HeroSectionDto';
import { ImageDto } from '../types/dto/ImageDto';

export const admin = express.Router();

admin.get('/project/:id', async (req, res, next) => {
  try {
    const projectId = parseInt(req.params.id, 10);

    const project = await getProject(projectId);

    res.send(project);
  } catch (err) {
    next(err);
  }
});

admin.post('/project', async (req, res, next) => {
  try {
    const createProjectDto = plainToClass(CreateProjectDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createProjectDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectId = await createProject(createProjectDto);

    res.send({ id: projectId });
  } catch (err) {
    next(err);
  }
});

admin.put('/project/:id', async (req, res, next) => {
  try {
    const createProjectDto = plainToClass(CreateProjectDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createProjectDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectId = parseInt(req.params.id, 10);

    await updateProject(projectId, createProjectDto);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.delete('/project/:id', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));

    const projectId = parseInt(req.params.id, 10);

    await deleteProject(projectId);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.post('/image', async (req, res, next) => {
  try {
    const { formData } = req.context;

    const saveImageDto = plainToClass(ImageDto, formData, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(saveImageDto, { validationError: { target: false, value: false } });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const imageUrl = await saveImage(saveImageDto);

    res.send({ url: imageUrl });
  } catch (err) {
    next(err);
  }
});

admin.get('/email', async (req, res, next) => {
  try {
    const emails = await getEmails();

    res.send(emails);
  } catch (err) {
    next(err);
  }
});

admin.post('/main', async (req, res, next) => {
  try {
    const heroSectionDto = plainToClass(HeroSectionDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(heroSectionDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await createHeroSection(heroSectionDto);

    res.send({ succes: true });
  } catch (err) {
    next(err);
  }
});

admin.post('/project/:id/deploy', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));

    const projectId = parseInt(req.params.id, 10);

    const result = await deployProject(projectId);

    res.send(result);
  } catch (err) {
    next(err);
  }
});
