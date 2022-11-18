import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Candidate } from './Candidate';
import { Participation } from './Participation';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { TwitterToken } from './TwitterTokens';
import { encrypt } from '../helpers';
import { TelegramUser } from './TelegramUser';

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

  @OneToOne(() => TwitterToken, (tt) => tt.investor, { onDelete: 'CASCADE' })
  twitterTokens!: TwitterToken;

  @OneToOne(() => TelegramUser, (tu) => tu.investor, { onDelete: 'CASCADE' })
  telegramUser!: TelegramUser;

  // @Column('varchar', {
  //   unique: false,
  // })
  // firstName?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // lastName?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // bio?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // avatar?: string | undefined;

  // @Column('jsonb', {
  //   unique: false,
  // })
  // media?: Record<string, string>;
}
