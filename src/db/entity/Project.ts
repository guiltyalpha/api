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
import { SocialTask } from './SocialTask';
import { Sale } from './Sale';
import { Network } from './Network';
import { HeroSection } from './HeroSection';

export interface Media {
  discord?: string | null;
  telegram?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  whitepaper?: string | null;
  projectSite?: string | null;
  facebook?: string | null;
  reddit?: string | null;
  youtube?: string | null;
  medium?: string | null;
  github?: string | null;
  linkedin?: string | null;
}

export interface TierCondition {
  tier: number;
  price: number;
}

@Entity()
export class Project {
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
    default: 'ETH',
  })
  network!: Network['networkName'];

  @Column('varchar', {
    unique: false,
  })
  tokenSymbol!: string;

  @Column('varchar', {
    unique: false,
  })
  projectType!: 'IDO' | 'INO';

  @Column('varchar', {
    unique: false,
  })
  projectAddress!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  tokenAddress!: string | null;

  @Column('varchar', {
    unique: false,
  })
  backgroundImage!: string;

  @Column('varchar', {
    unique: false,
  })
  avatar!: string;

  @Column('varchar', {
    unique: false,
  })
  previewImage!: string;

  @Column('timestamp', { nullable: true })
  subscribeStartAt!: Date | null;

  @Column('timestamp', { nullable: true })
  subscribeEndAt!: Date | null;

  @Column('jsonb', {
    unique: false,
  })
  media?: Media;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  projectCurrency!: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  projectCurrencyAddress!: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  projectCurrencyIcon!: string;

  @Column('timestamp', { nullable: true })
  projectStartAt!: Date | null;

  @Column('timestamp', { nullable: true })
  projectEndAt!: Date | null;

  @Column('varchar', { default: null, nullable: true })
  participateButton!: string | null;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  tokenDecimals!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  projectCurrencyDecimals!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  deletedAt!: Date | null;

  @Column('boolean', { default: false })
  showStickyMenu!: boolean;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  whitelistProjectInfo!: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  whitelistBasicInfo!: string | null;

  @OneToMany(() => Sale, (s) => s.project)
  sales!: Sale[];

  @OneToMany(() => SocialTask, (st) => st.project)
  socialTasks?: SocialTask[];

  @OneToMany(() => Candidate, (c) => c.project)
  candidate?: Candidate[];

  @OneToOne(() => HeroSection, (hs) => hs.project, { onDelete: 'CASCADE' })
  heroSection!: HeroSection;
}
