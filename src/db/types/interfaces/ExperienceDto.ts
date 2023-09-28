export class createExperienceDto {
  name!: string;
  points!: number;
  body?: any;
  type!: ExperienceTaskType;
}

export type ExperienceTaskType =
  | 'connectTelegram'
  | 'connectTwitter'
  | 'connectDiscord'
  | 'connectWallet'
  | 'registerWithTwitter'
  | 'registerWithDiscord'
  | 'registerWithGoogle'
  | 'registerWithEmail'
  | 'registerWithPhone'
  | 'registerWithWallet'
  | 'connect2fa'
  | 'winGame'
  | 'dailyLogin'
  | 'inviteReferral'
  | 'completeFirstTask'
  | 'completeAllTasks'
  | 'completeScoreboardQuest'
  | 'completeLuckyDrawQuest'
  | 'completeGuaranteedQuest';

export type ExperienceBodyType = {
  concurrentReferralPoints?: number;
  concurrentDailyLoginPoints?: number[];
};
