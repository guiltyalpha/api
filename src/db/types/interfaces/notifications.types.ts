import { IsNotEmpty, IsString } from 'class-validator';

export type TNotificationTypes = 'quest' | 'manual' | 'push' | 'reward';

export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  type: TNotificationTypes;

  payload: {
    userIDs?: number[];
    questId?: number;
  };
}
