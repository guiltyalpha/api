import { Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToMany, JoinTable } from 'typeorm';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';
import { TokensStorageHistory } from './TokensStorageHistory';
import { PartnerProject } from './PartnerProject';
import { TrendingLoyaltyProjects } from './TrendingLoyaltyProjects';
import { LoyaltyProjectBody } from '../types/interfaces/loyalty';
import { Reward } from './Reward';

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
    nullable: true,
  })
  title!: string;

  @Column('varchar', {
    // TODO: Remove after rewards feature relise
    unique: false,
    nullable: true,
  })
  shortDescription!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  localizationId!: string;

  @Column('varchar', {
    unique: false,
  })
  projectName!: string;

  @Column('varchar', {
    // TODO: Remove after rewards feature relise
    unique: false,
    nullable: true,
  })
  backgroundImage?: string | null;

  @Column('varchar', {
    // TODO: Remove after rewards feature relise
    unique: false,
    nullable: true,
  })
  previewImage!: string;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  socialDescription!: string;

  @Column('numeric', {
    unique: true,
    default: null,
    nullable: true,
  })
  sortOrder!: number;

  @Column('timestamp', { nullable: true })
  startAt!: Date;

  @Column('timestamp', { nullable: true })
  endAt!: Date;

  @Column('timestamp', { nullable: true })
  claimingStartAt!: Date;

  @Column('timestamp', { nullable: true })
  claimingEndAt!: Date;

  @Column('numeric', { default: 0 })
  tokensAmount!: number;

  @Column('boolean', { default: false })
  completed?: boolean;

  @Column('boolean', { default: true })
  featured: boolean;

  @Column('varchar', { nullable: true })
  preview_img: string | null;

  @Column('boolean', { default: true })
  visible: boolean;

  @Column('jsonb', {
    unique: false,
    default: {
      minTokenAmount: 0,
      scoreboardRewards: [],
    },
  })
  body: LoyaltyProjectBody;

  @Column('boolean', { default: true })
  featured: boolean;

  @Column('varchar', { nullable: true })
  preview_img: string | null;

  @Column('boolean', { default: true })
  visible: boolean;

  @Column('boolean', { default: true })
  featured: boolean;

  @Column('varchar', { nullable: true })
  preview_img: string | null;

  @Column('boolean', { default: true })
  visible: boolean;

  @OneToMany(() => LoyaltyTask, (lt) => lt.loyaltyProject)
  loyaltyTasks?: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyProject)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => QuestProgress, (qp) => qp.loyaltyProject)
  @JoinTable()
  questProgresses!: QuestProgress[];

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.loyaltyProject)
  tokensStorageHistories!: TokensStorageHistory[];

  @OneToMany(() => TrendingLoyaltyProjects, (tsh) => tsh.loyaltyProject)
  trendingLoyaltyProjects!: TrendingLoyaltyProjects[];

  @ManyToMany(() => PartnerProject, (partnerProject) => partnerProject.loyaltyProjects)
  @JoinTable()
  partnerProjects!: PartnerProject[];

  @OneToMany(() => Reward, (r) => r.loyaltyProject)
  rewards!: Reward[];
}
