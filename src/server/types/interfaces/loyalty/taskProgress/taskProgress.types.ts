export interface OpenQuizProgressBody {
  id: number;

  answer: string;

  completedAt: Date;

  questProgressId: number;

  loyaltyTaskId: number;

  status: OpenQuizTypesStatus;
}

export enum OpenQuizTypesStatus {
  COMPLETED = 'completed',
  INVALID = 'invalid',
}
