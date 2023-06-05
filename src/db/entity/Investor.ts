import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Candidate } from './Candidate';
import { Participation } from './Participation';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { TwitterUser } from './TwitterUser';
import { Suggestion } from './Suggestion';
import { TelegramUser } from './TelegramUser';
import { TokensStorage } from './TokensStorage';
import { ReferralInfo } from './ReferralInfo';
import { DiscordUser } from './DiscordUser';
import { TwitterToken } from './TwitterTokens';
import { DiscordToken } from './DiscordTokens';
import { GoogleUser } from './GoogleUser';
import { EmailUser } from './EmailUser';
import { TwoFactorAuth } from './TwoFactorAuth';
import { TwoFactorCodeSendHistory } from './TwoFactorCodeSendHistory';
import { QuestCompletedTwitterUnlimitedTasks } from './QuestCompletedTwitterTasks';
import { QuestProgress } from './QuestProgress';
import { PhoneUser } from './PhoneUser';
import { PartnerProject } from './PartnerProject';
import { WalletUser } from './WalletUser';

@Entity()
export class Investor {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    nullable: false,
    default: () => 'uuid_generate_v4()',
  })
  analytics_id!: string;

  @Column('varchar', {
    unique: true,
    nullable: true,
  })
  username!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Candidate, (c) => c.investor)
  candidate?: Candidate[];

  @OneToMany(() => Participation, (c) => c.investor)
  participation?: Participation[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.investor)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => QuestProgress, (qp) => qp.investor)
  questProgresses!: QuestProgress[];

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions!: Suggestion[];

  @OneToOne(() => TwitterToken, (tt) => tt.investor, { onDelete: 'CASCADE' })
  twitterTokens!: TwitterToken;

  @OneToOne(() => TwitterUser, (tu) => tu.investor, { onDelete: 'CASCADE' })
  twitterUser!: TwitterUser;

  @OneToOne(() => DiscordUser, (du) => du.investor, { onDelete: 'CASCADE' })
  discordUser!: DiscordUser;

  @OneToOne(() => DiscordToken, (dt) => dt.investor, { onDelete: 'CASCADE' })
  discordTokens!: DiscordToken;

  @OneToOne(() => TelegramUser, (tu) => tu.investor, { onDelete: 'CASCADE' })
  telegramUser!: TelegramUser;

  @OneToOne(() => TokensStorage, (ts) => ts.investor, { onDelete: 'CASCADE' })
  tokensStorage!: TokensStorage;

  @OneToOne(() => ReferralInfo, (r) => r.investor, { onDelete: 'CASCADE' })
  referralInfo!: ReferralInfo;

  @OneToOne(() => GoogleUser, (gu) => gu.investor, { onDelete: 'CASCADE' })
  googleUser!: GoogleUser;

  @OneToOne(() => EmailUser, (eu) => eu.investor, { onDelete: 'CASCADE' })
  emailUser!: EmailUser;

  @OneToOne(() => PhoneUser, (pu) => pu.investor, { onDelete: 'CASCADE' })
  phoneUser!: PhoneUser;

  @OneToOne(() => WalletUser, (wu) => wu.investor, { onDelete: 'CASCADE' })
  walletUser!: WalletUser | null;

  @OneToOne(() => TwoFactorAuth, (tfa) => tfa.investor, { onDelete: 'CASCADE' })
  twoFactorAuth!: TwoFactorAuth;

  @OneToMany(() => TwoFactorCodeSendHistory, (tfa) => tfa.investor)
  twoFactorCodeSendHistory!: TwoFactorCodeSendHistory[];

  @OneToMany(() => QuestCompletedTwitterUnlimitedTasks, (tfa) => tfa.investor)
  questCompletedTwitterUnlimitedTasks!: QuestCompletedTwitterUnlimitedTasks[];

  @OneToMany(() => PartnerProject, (partnerProject) => partnerProject.investor)
  partnerProjects!: PartnerProject[];

  private _wallet?: string | null = null;

  get wallet(): string | null {
    return this._wallet || this.walletUser?.address || null;
  }

  set wallet(value: string | null | undefined) {
    this._wallet = value === undefined ? this.walletUser?.address || null : value;
  }
}
