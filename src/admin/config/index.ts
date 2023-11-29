import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, validate } from 'class-validator';
import { Expose, plainToClass } from 'class-transformer';

class ConfigDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_NODE_ENV!: 'DEV' | 'PROD';

  @Expose()
  @IsInt()
  @IsNotEmpty()
  ADMIN_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  AWS_ACCESS_KEY_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  AWS_SECRET_ACCESS_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  AWS_REGION!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  PRIVATE_KEY_FOR_DEPLOY!: string;

  @Expose()
  @IsString()
  @IsOptional()
  PRIVATE_KEY_TOKEN_HOLDER_FOR_TEST!: string;

  @Expose()
  @IsString()
  @IsOptional()
  DEFAULT_PARTNER_PROJECT_LOGO!: string;

  @Expose()
  @IsString()
  @IsOptional()
  REMOVE_BOTOMETER_REQUEST_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  LOYALTY_HANDLER_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_PROJECT!: string;

  @Expose()
  @IsString()
  @IsOptional()
  GOOGLE_TRANSLATE_CLIENT_EMAIL!: string;

  @Expose()
  @IsString()
  @IsOptional()
  SET_AG_TOKENS_AVAILABLE_TO_CLAIM!: string;

  @Expose()
  @IsString()
  UPDATE_LOYALTY_PROJECTS_TRENDING_PERIOD!: string;

  @Expose()
  @IsString()
  @IsOptional()
  TRENDING_DATES!: number;

  @Expose()
  @IsString()
  @IsOptional()
  TRENDING_TOP_RECORDS!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_HOST!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_NAME!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DB_USER!: string;

  @Expose()
  @IsInt()
  @IsNotEmpty()
  DB_PORT!: number;

  @Expose()
  @IsString()
  @IsNotEmpty()
  S3_BUCKET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ADMIN_LOGIN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CONSUMER_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CONSUMER_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_APP_BEARER_TOKEN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_CALLBACK_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_LOGIN_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_CLIENT_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_CLIENT_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_REDIRECT_URI!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  DISCORD_SCOPE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TELEGRAM_BOT_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TELEGRAM_BOT_NAME!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TELEGRAM_API_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TELEGRAM_BOT_TOKEN!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TELEGRAM_BOT_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_ID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  GOOGLE_CALLBACK_URL!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWILIO_KEY_SID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWILIO_ACCOUNT_SID!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWILIO_AUTH_TOKEN_SECRET!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWILIO_VERIFY_SERVICE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  TWITTER_MESSAGE_CONSUMPTION_RATE!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  UPDATE_TWEET_IDS_PERIOD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  CHECK_TG_DS_TASKS_PERIOD!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  IV!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  ENCRYPTION_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  SCRAPERAPI_KEY!: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  NOTIFICATION_SERVICE_HOST!: string;

  @Expose()
  @IsNumber()
  @IsOptional()
  ADMIN_CLEARABLE_QUEST_ID?: number;

  @Expose()
  @IsString()
  @IsOptional()
  LUCKY_DRAW_WINNERS_PERIOD?: string;
}

export const getConfig = (): ConfigDto => {
  const config = plainToClass(ConfigDto, process.env, {
    enableImplicitConversion: true,
    excludeExtraneousValues: true,
  });

  validate(config, { validationError: { target: false, value: false } }).then((validationErrors) => {
    if (validationErrors.length) {
      throw new Error(JSON.stringify(validationErrors));
    }
  });

  return config;
};
