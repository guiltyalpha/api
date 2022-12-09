import { Column, OneToOne, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Media } from './interfaces/media';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { LoyaltyProjectTokensEarnRule } from './LoyaltyProjectTokensEarnRule';
import { Token } from './Token';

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

  @Column('numeric', { nullable: true })
  tokensAmount!: number;

  @OneToMany(() => LoyaltyTask, (lt) => lt.loyaltyProject)
  loyaltyTasks?: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.investor)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToOne(() => LoyaltyProjectTokensEarnRule, (lpter) => lpter.loyaltyProject, { onDelete: 'CASCADE' })
  tokensStorage!: LoyaltyProjectTokensEarnRule;

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: false })
  tokenId!: number;
}
