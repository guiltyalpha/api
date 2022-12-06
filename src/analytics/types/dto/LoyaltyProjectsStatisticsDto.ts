export class LoyaltyProjectsStatisticsDto {
  'Progects onboarded'!: number;
  'AlphaLoyalty members (total)'!: number;
  'AlphaLoyalty (new members)'!: number;
  'AlphaLoyalty (returning members)'!: number;
  'Tasks completed total'!: number;
  'Tasks completed (new members)'!: number;
  'Tasks completed (returning members)'!: number;
  'Points earned (total)'!: number;
  'Points earned (new members)'!: number;
  'Points earned (returning members)'!: number;
  'DailyActiveUsers (AlphaLoyalty)': number;
  'WeeklyActiveUsers (AlphaLoyalty)': number;
  'MonthlyActiveUsers (AlphaLoyalty)': number;
}

export class LoyaltyProjectStatisticsDto {
  'AlphaLoyalty members (total)'!: number;
  'AlphaLoyalty (new members)'!: number;
  'AlphaLoyalty (returning members)'!: number;
  'Tasks completed total'!: number;
  'Tasks completed (new members)'!: number;
  'Tasks completed (returning members)'!: number;
  'Points earned (total)'!: number;
  'Points earned (new members)'!: number;
  'Points earned (returning members)'!: number;
}

export class LoyaltyProjectStatisticsFullDto {
  'AlphaLoyalty members (total)'!: number;
  'AlphaLoyalty (new members)'!: number;
  'AlphaLoyalty (returning members)'!: number;
  'Tasks completed total'!: number;
  'Tasks completed (new members)'!: number;
  'Tasks completed (returning members)'!: number;
  'Points earned (total)'!: number;
  'Points earned (new members)'!: number;
  'Points earned (returning members)'!: number;

  'DailyActiveUsers (AlphaLoyalty)'?: number;
  'WeeklyActiveUsers (AlphaLoyalty)'?: number;
  'MonthlyActiveUsers (AlphaLoyalty)'?: number;
}
