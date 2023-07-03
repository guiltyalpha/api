import { In } from 'typeorm';
import { taskProgressModel } from '../../../../db/models';
import { TwitterTaskProgressBody } from '../../../../db/types/interfaces/taskProgress/twitterUnlimited.types';

export const updateEndUnlimitedProgramDate = async (loyaltyTasksIds: number[], newProjectEnd: Date) => {
  const completedUnlimitedProgresses = await taskProgressModel.getByConditionsWithRelations({
    loyaltyTaskId: In(loyaltyTasksIds),
  });

  const updatedCompletedUnlimitedProgresses = completedUnlimitedProgresses.map((aProgress) => {
    (aProgress.json as TwitterTaskProgressBody).unlimitedEndAt = newProjectEnd;
    return aProgress;
  });
  await taskProgressModel.save(updatedCompletedUnlimitedProgresses);
};
