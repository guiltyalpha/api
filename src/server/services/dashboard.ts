import { getRepository, LessThan } from 'typeorm';
import { Project } from '../../db/entity/Project';
import { getChain } from '../../shared/chainId';
import { Dashboard } from '../../shared/interfaces';
import { generateS3Path } from './generateS3Path';

export const getDashboard = async (): Promise<Dashboard[]> => {
  const finishedProjects = await getRepository(Project).find({ where: { projectEndAt: LessThan(new Date()) } });

  const res: Dashboard[] = finishedProjects.map((x) => {
    const chain = getChain(x.projectCurrency);

    return {
      projectId: x.id,
      previewImage: generateS3Path(x.previewImage),
      projectAddress: x.projectAddress,
      projectName: x.projectName,
      tokenSymbol: x.tokenSymbol,
      vesting: x.vesting,
      chainId: chain.chaindId,
      node: chain.node,
    };
  });

  return res;
};
