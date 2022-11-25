import { getRepository } from 'typeorm';
import { Investor, Participation, Sale } from '../../../db/entity';
import { getParticipationInfo } from '../contractsCalls';

export const updateClaimedAllocation = async (investorId: Investor['id'], saleId: Sale['id'], wallet: string) => {
  const participation = await getRepository(Participation).findOneOrFail({
    where: { investorId, saleId },
    relations: ['sale', 'sale.project'],
  });
  if (participation.sale.vesting.length <= 0) return;
  let claimablePercentage = 0;

  for (let i = 0; i < participation.sale.vesting.length; i += 1) {
    if (new Date() >= new Date(participation.sale.vesting[i].claimDate)) {
      claimablePercentage += participation.sale.vesting[i].percentage;
    }
  }

  if (claimablePercentage === 0) return;

  let availableClaim = (participation.boughtAllocation * claimablePercentage) / 100 - participation.claimedAllocation;
  if (participation.sale.project.projectType === 'INO') {
    availableClaim = Math.floor(availableClaim);
  }

  // if (availableClaim === 0) return;

  const updatingTime = new Date(participation.updatedAt);
  updatingTime.setMinutes(updatingTime.getSeconds() + 10); // timestamp
  if (new Date(updatingTime) < new Date()) {
    const participantInfo = await getParticipationInfo(participation, wallet);
    const claimedAllocation = parseInt(participantInfo[1]);
    if (claimedAllocation !== participation.claimedAllocation) {
      await getRepository(Participation).update(participation.id, { claimedAllocation });
    }
  }
};
