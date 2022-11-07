import { LoyaltyProjectProgress } from './../../../db/entity/LoyaltyProjectProgress';
import { getRepository } from 'typeorm';
import { Suggestion } from '../../../db/entity';

export const getLoyaltySuggestions = async () => {
  const loyaltyTaskSuggestions = await getRepository(LoyaltyProjectProgress)
    .createQueryBuilder('loyalty_project_progress')
    .where(
      `exists (
    select *
    from jsonb_array_elements(loyalty_project_progress."completedLoyaltyTasks")
    where value -> 'body' -> 'multipleSuggestion' is not null
  )`,
    )
    .leftJoinAndSelect('loyalty_project_progress.investor', 'investor')
    .leftJoinAndSelect('loyalty_project_progress.loyaltyProject', 'loyaltyProject')
    .leftJoinAndSelect('loyaltyProject.loyaltyTasks', 'loyaltyTasks')
    .getMany();

  console.log(loyaltyTaskSuggestions);
};
