import { getRepository, LessThan } from 'typeorm';
import { Project } from '../../db/entity/Project';
import { getChainId } from '../../shared/chainId';
import { Dashboard } from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

export const getDashboard = async (): Promise<Dashboard[]> => {
  const finishedProjects = await getRepository(Project).find({ where: { projectEndAt: LessThan(new Date()) } });

  const res: Dashboard[] = finishedProjects.map((x) => {
    return {
      projectId: x.id,
      previewImage: generateS3Path(x.previewImage),
      projectAddress: x.projectAddress,
      projectName: x.projectName,
      tokenSymbol: x.tokenSymbol,
      vesting: x.vesting,
      chainId: getChainId(x.projectCurrency),
    };
  });

  return res;
};
