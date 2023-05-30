import { questCompletedTwitterUnlimitedTasksModel } from '../../../../db/models/questCompletedTwitterUnlimitedTasksModel';

export const updateEndUnlimitedProgramDate = async (loyaltyTasksIds: number[], newProjectEnd: Date) => {
  const completedUnlimitedProgresses = await questCompletedTwitterUnlimitedTasksModel.getByLoyaltyTaskIds(
    loyaltyTasksIds,
  );
  const updatedCompletedUnlimitedProgresses = completedUnlimitedProgresses.map((aProgress) => {
    aProgress.unlimitedEndAt = newProjectEnd;
    return aProgress;
  });
  await questCompletedTwitterUnlimitedTasksModel.updateMany(updatedCompletedUnlimitedProgresses);
};
