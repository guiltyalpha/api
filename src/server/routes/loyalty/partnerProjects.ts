import { Router } from 'express';
import { getPartnerProject } from '../../services/loyalty/partnerProject';
import { Logger } from '../../helpers/dataDogLogger';
const dataDogLogger = new Logger();
export const partnerProject = Router();

partnerProject.get('/partner-projects/:link', async (req, res, next) => {
  try {
    const projectLinkTitle = req.params.link;
    const language = req.header('language');
    if (!projectLinkTitle) throw new Error('no link');

    const project = await getPartnerProject(projectLinkTitle, language);
    dataDogLogger.info(req, { project });
    res.send({ project });
  } catch (error) {
    dataDogLogger.error(req, { error });
    next(error);
  }
});
