import { VestingItem } from '../../../db/entity/Sale';

export const isSaleWithoutVesting = (vesting: VestingItem[]) => {
  return vesting.filter((vestingRecord) => vestingRecord.claimDate === 0).length !== 0;
};
