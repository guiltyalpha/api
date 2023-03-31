import { DiscordEntryDto } from './discordDto';
import { GoogleEntryDto } from './googleDto';
import { TwitterEntryDto } from './twitterDto';
import { EmailEntryDto } from './emailDto';

export type EntryDto = TwitterEntryDto | DiscordEntryDto | GoogleEntryDto | EmailEntryDto;
