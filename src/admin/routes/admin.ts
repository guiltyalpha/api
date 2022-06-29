import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import express from 'express';
import { getEmails, saveEmails } from '../services/email';

import { UpdateSocialTaskDto, CreateSocialTaskDto } from './../types/dto/project/SocialTaskDto';

import {
  updateSocialTask,
  createSocialTask,
  getSocialTasks,
  deleteSocialTask,
  getWhitelistCandidates,
  updateHeroSection,
  deleteHeroSection,
  getHeroSections,
} from './../services/project';
import { calculateDecimalsAndExchangeRate } from '../services/generateData';

import { saveImage } from '../services/image';
import { getNetworks, updateNetwork, createNetwork, deleteNetwork } from '../services/network';
import {
  createHeroSection,
  createProject,
  createSale,
  deleteProject,
  deleteSale,
  deploySale,
  getProject,
  updateProject,
  updateSale,
} from '../services/project';
import { addShortLink, deleteShortLink } from '../services/shortLink';
import { CreateNetworkDto, UpdateNetworkDto } from '../types/dto/CreateNetworkDto';
import { CreateProjectDto, UpdateProjectDto } from '../types/dto/project/ProjectDto';
import { CreateSaleDto, UpdateSaleDto } from '../types/dto/SaleDto';
import { GenerateDataDto } from '../types/dto/GenerateDataDto';
import { CreateHeroSectionDto, UpdateHeroSectionDto } from '../types/dto/HeroSectionDto';
import { ImageDto } from '../types/dto/ImageDto';
import { ShortLinkDeleteDto, ShortLinkDto } from '../types/dto/ShortDto';

export const admin = express.Router();

admin.post('/project', async (req, res, next) => {
  try {
    const createProjectDto = plainToClass(CreateProjectDto, req.body, {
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

admin.get('/project/:id', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));

    const projectId = parseInt(req.params.id, 10);

    const project = await getProject(projectId);

    res.send(project);
  } catch (err) {
    next(err);
  }
});

admin.put('/project/:id', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));

    const updateProjectDto = plainToClass(UpdateProjectDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(updateProjectDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectId = parseInt(req.params.id, 10);

    await updateProject(projectId, updateProjectDto);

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

admin.get('/project/:id/socialtask', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));
    const projectId = parseInt(req.params.id, 10);

    const socialTasks = await getSocialTasks(projectId);
    res.send(socialTasks);
  } catch (err) {
    next(err);
  }
});

admin.post('/project/:id/socialtask', async (req, res, next) => {
  try {
    const createSocialTaskDto = plainToClass(CreateSocialTaskDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createSocialTaskDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectId = parseInt(req.params.id, 10);

    await createSocialTask(projectId, createSocialTaskDto);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.put('/project/:id/socialtask/:socialTaskId', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));
    if (!req.params.socialTaskId) next(new Error('No socialtask id'));

    const updateSocialTaskDto = plainToClass(UpdateSocialTaskDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(updateSocialTaskDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const projectId = parseInt(req.params.id, 10);
    const socialTaskId = parseInt(req.params.socialTaskId, 10);

    await updateSocialTask(projectId, socialTaskId, updateSocialTaskDto);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.delete('/project/:id/socialtask/:socialTaskId', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));
    if (!req.params.socialTaskId) next(new Error('No socialtask id'));

    const projectId = parseInt(req.params.id, 10);
    const socialTaskId = parseInt(req.params.socialTaskId, 10);

    await deleteSocialTask(projectId, socialTaskId);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.get('/project/:id/whitelist', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No project id'));
    const projectId = parseInt(req.params.id, 10);

    const whitelist = await getWhitelistCandidates(projectId);
    res.send(whitelist);
  } catch (err) {
    next(err);
  }
});

admin.post('/sale', async (req, res, next) => {
  try {
    const createSaleDto = plainToClass(CreateSaleDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createSaleDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const saleId = await createSale(createSaleDto);

    res.send({ id: saleId });
  } catch (err) {
    next(err);
  }
});

admin.put('/sale/:id', async (req, res, next) => {
  try {
    const updateSaleDto = plainToClass(UpdateSaleDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(updateSaleDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const saleId = parseInt(req.params.id, 10);

    await updateSale(saleId, updateSaleDto);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.delete('/sale/:id', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No sale id'));

    const saleId = parseInt(req.params.id, 10);

    await deleteSale(saleId);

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

admin.get('/email', async (_req, res, next) => {
  try {
    const emails = await getEmails();

    res.send(emails);
  } catch (err) {
    next(err);
  }
});

admin.post('/emails', async (req, res, next) => {
  try {
    const result = await saveEmails(req.body);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

admin.get('/main', async (_req, res, next) => {
  try {
    const heroSections = await getHeroSections();
    res.send(heroSections);
  } catch (err) {
    next(err);
  }
});

admin.post('/main', async (req, res, next) => {
  try {
    const heroSectionDto = plainToClass(CreateHeroSectionDto, req.body, {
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

admin.put('/main/:heroSectionId', async (req, res, next) => {
  try {
    if (!req.params.heroSectionId) next(new Error('No heroSection Id'));

    const heroSectionId = parseInt(req.params.heroSectionId, 10);

    const heroSectionDto = plainToClass(UpdateHeroSectionDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(heroSectionDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await updateHeroSection(heroSectionId, heroSectionDto);

    res.send({ succes: true });
  } catch (err) {
    next(err);
  }
});
admin.delete('/main/:heroSectionId', async (req, res, next) => {
  try {
    if (!req.params.heroSectionId) next(new Error('No heroSection Id'));

    const heroSectionId = parseInt(req.params.heroSectionId, 10);

    await deleteHeroSection(heroSectionId);

    res.send({ succes: true });
  } catch (err) {
    next(err);
  }
});

admin.post('/sale/:id/deploy', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No sale id'));

    const saleId = parseInt(req.params.id, 10);

    const result = await deploySale(saleId);

    res.send(result);
  } catch (err) {
    next(err);
  }
});

admin.get('/network', async (req, res, next) => {
  try {
    const networks = await getNetworks();

    res.send(networks);
  } catch (err) {
    next(err);
  }
});

admin.post('/network', async (req, res, next) => {
  try {
    const createNetworkDto = plainToClass(CreateNetworkDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(createNetworkDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await createNetwork(createNetworkDto);

    res.send(true);
  } catch (err) {
    next(err);
  }
});

admin.put('/network/:id', async (req, res, next) => {
  if (!req.params.id) next(new Error('No network id'));
  try {
    const updateNetworkDto = plainToClass(UpdateNetworkDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(updateNetworkDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const networkId = parseInt(req.params.id, 10);

    await updateNetwork(networkId, updateNetworkDto);

    res.send(true);
  } catch (err) {
    next(err);
  }
});

admin.delete('/network/:id', async (req, res, next) => {
  try {
    if (!req.params.id) next(new Error('No network id'));

    const networkId = parseInt(req.params.id, 10);

    await deleteNetwork(networkId);

    res.send({ success: true });
  } catch (err) {
    next(err);
  }
});

admin.post('/generate-decimals', async (req, res, next) => {
  try {
    const generateDataDto = plainToClass(GenerateDataDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(generateDataDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    const data = calculateDecimalsAndExchangeRate(generateDataDto);

    res.send(data);
  } catch (err) {
    next(err);
  }
});

admin.post('/short-link', async (req, res, next) => {
  try {
    const shortDataDto = plainToClass(ShortLinkDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(shortDataDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await addShortLink(shortDataDto);

    res.send({ succes: true });
  } catch (err) {
    next(err);
  }
});

admin.delete('/short-link', async (req, res, next) => {
  try {
    const shortDataDto = plainToClass(ShortLinkDeleteDto, req.body, {
      enableImplicitConversion: true,
      excludeExtraneousValues: true,
    });

    const validationErrors = await validate(shortDataDto, {
      validationError: { target: false, value: false },
    });

    if (validationErrors.length) {
      return next(validationErrors);
    }

    await deleteShortLink(shortDataDto);

    res.send({ succes: true });
  } catch (err) {
    next(err);
  }
});
