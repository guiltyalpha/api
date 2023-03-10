import { DiscordEntryDto } from './discordDto';
import { GoogleEntryDto } from './googleDto';
import { TwitterEntryDto } from './twitterDto';

export type EntryDto = TwitterEntryDto | DiscordEntryDto | GoogleEntryDto;
