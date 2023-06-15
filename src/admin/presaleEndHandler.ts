import { createQueryBuilder, getRepository } from 'typeorm';

import { Investor } from '../db/entity/Investor';
import { Participation } from '../db/entity/Participation';
import { Project } from '../db/entity/Project';
import { Sale } from '../db/entity/Sale';
import { getChain } from './services/chainId';
import { callProjectContract, ContractMethod } from '../shared/services/contract';
import { WalletUser } from '../db/entity';

export const handleFinishedSale = async (saleId: number) => {
  try {
    const date1 = new Date();

    const sale = await getRepository(Sale).findOne({ where: { id: saleId }, relations: ['project'] });

    if (!sale || !sale.project.projectAddress) {
      return;
    }

    const chain = await getChain(sale.project.network);

    const saleParticipants = await callProjectContract(
      {
        contract: sale.project.projectAddress,
        method: ContractMethod.getTokenSaleParticipants,
        params: {
          $1saleId: sale.id.toString(),
        },
      },
      'call',
      chain.node,
      sale.project.projectType === 'INO',
    );

    await Promise.all(
      saleParticipants.map(async (wallet) => {
        let investor = await getRepository(Investor).findOne({
          where: { walletUser: { address: wallet.toLowerCase() } },
        });

        if (!investor) {
          const newInvestor = new Investor();

          const newWalletUser = new WalletUser();
          newWalletUser.address = wallet.toLowerCase();

          newInvestor.walletUser = newWalletUser;

          investor = await getRepository(Investor).save(newInvestor);
        }

        if (!investor.walletUser?.address) return;

        const participationAlreadyExist = await getRepository(Participation).findOne({
          where: { saleId, investorId: investor.id },
        });

        if (participationAlreadyExist) {
          console.error('participationAlreadyExist', participationAlreadyExist);
          return;
        }

        const participantInfo = await callProjectContract(
          {
            contract: sale.project.projectAddress,
            method: ContractMethod.getTokenSaleParticipantInfo,
            params: {
              $1saleId: sale.id.toString(),
              $2wallet: investor.walletUser.address,
            },
          },
          'call',
          chain.node,
          sale.project.projectType === 'INO',
        );

        const participation = new Participation();

        participation.investorId = investor.id;
        participation.saleId = saleId;
        participation.boughtAllocation = participantInfo[0];
        participation.claimedAllocation = participantInfo[1];

        await getRepository(Participation).insert(participation);
      }),
    );

    await getRepository(Sale).update(sale.id, { handled: true });

    console.log(`sale ${sale.id} handled `, new Date().getTime() - date1.getTime());
  } catch (err) {
    console.error(err);
  }
};

export const presaleEndHandler = async () => {
  setInterval(async () => {
    const endedSales = await createQueryBuilder()
      .select('s.id', 'id')
      .from(Sale, 's')
      .innerJoin(Project, 'p', 'p.id = s."projectId"')
      .where('p."projectEndAt" is not null')
      .andWhere('p."projectEndAt" <= now() ')
      .andWhere('s.handled = :handled', { handled: false })
      .execute();

    endedSales.forEach((sale) => {
      handleFinishedSale(sale.id);
    });
  }, 10000);
};
