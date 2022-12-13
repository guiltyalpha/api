import { DiscordEntryDto } from './discordDto';
import { TwitterEntryDto } from './twitterDto';

export type EntryDto = TwitterEntryDto | DiscordEntryDto;
