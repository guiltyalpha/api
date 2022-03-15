import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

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

export interface ProjectDescriptionLink {
  title: string;
  url: string;
}

export interface ProjectDescription {
  type: ProjectDescriptionType;
  content: string | Array<string | ProjectDescriptionLink>;
}

export enum ProjectDescriptionType {
  text = 'text',
  image = 'image',
  title = 'title',
  paragraph = 'paragraph',
  bold = 'bold',
  italic = 'italic',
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
  })
  hardCap!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  raised!: number;

  @Column('varchar', {
    unique: false,
  })
  vesting!: string;

  @Column('varchar', {
    unique: false,
  })
  projectCurrency!: string;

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

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  deletedAt!: Date | null;
}
