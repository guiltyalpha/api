import { Column, OneToOne, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Media } from './interfaces/media';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { LoyaltyProjectTokensEarnRule } from './LoyaltyProjectTokensEarnRule';
import { Token } from './Token';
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
  shortDescription!: string;

  @Column('varchar', {
    unique: false,
  })
  projectName!: string;

  @Column('varchar', {
    unique: false,
  })
  backgroundImage?: string | null;

  @Column('varchar', {
    unique: false,
  })
  avatar?: string | null;

  @Column('varchar', {
    unique: false,
  })
  previewImage!: string;

  @Column('jsonb', {
    unique: false,
  })
  media!: Media | Media[];

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('timestamp', { nullable: true })
  startAt!: Date;

  @Column('timestamp', { nullable: true })
  endAt!: Date;

  @Column('numeric', { default: 0 })
  tokensAmount?: number;

  @Column('boolean', { default: false })
  complited?: boolean;

  @OneToMany(() => LoyaltyTask, (lt) => lt.loyaltyProject)
  loyaltyTasks?: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyProject)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => LoyaltyProjectTokensEarnRule, (lpter) => lpter.loyaltyProject, { onDelete: 'CASCADE' })
  loyaltyProjectTokensEarnRules!: LoyaltyProjectTokensEarnRule[];

  @ManyToOne(() => Token, (t) => t.loyaltyProjects)
  token?: Token;

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.loyaltyProject)
  tokensStorageHistories!: TokensStorageHistory[];
}
