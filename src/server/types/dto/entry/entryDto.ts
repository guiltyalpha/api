import { DiscordEntryDto } from './discordDto';
import { GoogleEntryDto } from './googleDto';
import { TwitterEntryDto } from './twitterDto';
import { EmailEntryDto } from './emailEntryDto';

export type EntryDto = TwitterEntryDto | DiscordEntryDto | GoogleEntryDto | EmailEntryDto;
