import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { DeployHistory } from './DeployHistory';

export interface Media {
  discord?: string;
  telegram?: string;
  instagram?: string;
  twitter?: string;
  whitepaper?: string;
  projectSite?: string;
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
    default: '',
  })
  tokenHolder!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  tokenAddress!: string | null;

  @Column('int', {
    unique: false,
  })
  totalSupply!: number;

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

  @Column('varchar', {
    unique: false,
  })
  status!: string;

  @Column('timestamp', { nullable: true })
  subscribeStartAt!: Date | null;

  @Column('timestamp', { nullable: true })
  subscribeEndAt!: Date | null;

  @Column('varchar', {
    unique: false,
  })
  creatorName!: string;

  @Column('jsonb', {
    unique: false,
  })
  media?: Media;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  hardCap!: number | null;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  raised!: number;

  @Column('jsonb', {
    unique: false,
    default: [100, 0],
  })
  vesting!: number[];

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

  @Column('varchar', {
    unique: false,
  })
  accessType!: string;

  @Column('varchar', {
    unique: false,
  })
  minAllocation!: number;

  @Column('varchar', {
    unique: false,
  })
  maxAllocation!: number;

  @Column('timestamp', { nullable: true })
  projectStartAt!: Date | null;

  @Column('timestamp', { nullable: true })
  projectEndAt!: Date | null;

  @Column('jsonb', {
    unique: false,
  })
  tierCondition?: TierCondition[];

  @Column('varchar', { default: null, nullable: true })
  participateButton!: string | null;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  pricePerToken!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  deletedAt!: Date | null;

  @Column('boolean', { default: false })
  deployed!: boolean;

  @OneToMany(() => DeployHistory, (s) => s.project)
  segments!: DeployHistory[];

  @Column('boolean', { default: false })
  showStickyMenu!: boolean;
}
