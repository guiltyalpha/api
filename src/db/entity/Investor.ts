import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';

import { Candidate } from './Candidate';
import { Participation } from './Participation';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { TwitterToken } from './TwitterTokens';
import { encrypt } from '../helpers';
import { Suggestion } from './Suggestion';
import { TelegramUser } from './TelegramUser';
import { ReferralInfo } from './ReferralInfo';

@Entity()
export class Investor {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    transformer: encrypt,
  })
  wallet!: string;

  @Column()
  @Generated('uuid')
  nonce!: string;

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

  @OneToMany(() => Suggestion, (s) => s.investor)
  suggestions!: Suggestion[];

  @OneToOne(() => TwitterToken, (tt) => tt.investor, { onDelete: 'CASCADE' })
  twitterTokens!: TwitterToken;

  @OneToOne(() => TelegramUser, (tu) => tu.investor, { onDelete: 'CASCADE' })
  telegramUser!: TelegramUser;

  @OneToOne(() => ReferralInfo, (r) => r.investor, { onDelete: 'CASCADE' })
  referralInfo!: ReferralInfo;

  // @OneToMany(() => ReferralInfo, (ci) => c.referrer)
  // referrals!: ReferralInfo[];

  // @ManyToOne(() => Investor, (i) => i.referrals)
  // referrer!: Investor;
}
