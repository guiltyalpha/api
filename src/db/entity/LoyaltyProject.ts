import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Media } from './interfaces/media';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { TokensStorageHistory } from './TokensStorageHistory';

@Entity()
export class LoyaltyProject {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    nullable: true,
  })
  linkTitle!: string;

  @Column('varchar', {
    unique: false,
  })
  projectName!: string;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('timestamp', { nullable: true })
  startAt!: Date;

  @Column('timestamp', { nullable: true })
  endAt!: Date;

  @Column('timestamp', { nullable: true })
  claimingStartAt!: Date;

  @Column('timestamp', { nullable: true })
  claimingEndAt!: Date;

  @Column('varchar', {
    unique: false,
  })
  logo?: string | null;

  @Column('boolean', { default: true })
  verificationIcon!: boolean;

  @Column('jsonb', {
    unique: false,
  })
  media?: Media;

  @Column('numeric', { default: 0 })
  tokensAmount!: number;

  @Column('boolean', { default: false })
  complited?: boolean;

  @OneToMany(() => LoyaltyTask, (lt) => lt.loyaltyProject)
  loyaltyTasks?: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyProject)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.loyaltyProject)
  tokensStorageHistories!: TokensStorageHistory[];
}
