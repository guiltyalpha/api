import express from 'express';

import { getProject, getProjects } from '../services/project';

export const project = express.Router();

project.get('/project', async (req, res, next) => {
  try {
    const result = await getProjects();

    res.send(result);
  } catch (err) {
    next(err);
  }
});

project.get('/project/:id', async (req, res, next) => {
  try {
    const projectId = parseInt(req.params.id, 10);

    const result = await getProject(projectId);

    res.send(result);
  } catch (err) {
    next(err);
  }
});
