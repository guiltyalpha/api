import { IsNotEmpty, IsString } from 'class-validator';

class OpenAnswerTasks {
  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  answer: string;
}

export class OpenAnswerTask extends OpenAnswerTasks {}

export class EmailTask extends OpenAnswerTasks {}
