import { BaseQuestTaskProgressDto } from './questTaskProgress.dto';
import { IsEmail, IsString } from 'class-validator';

export class EmailTaskProgressDto extends BaseQuestTaskProgressDto {
  @IsEmail()
  email: string;

  @IsString()
  answer: string;
}

export class OpenAnswerTaskProgressDto extends BaseQuestTaskProgressDto {
  @IsEmail()
  email: string;

  @IsString()
  answer: string;
}
