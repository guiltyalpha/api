import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Presale {
  @PrimaryGeneratedColumn()
  id!: number;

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
  presaleType!: 'IDO' | 'INO';

  @Column('varchar', {
    unique: false,
  })
  presaleAddress!: string;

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
  media?: {
    discord?: string;
    telegram?: string;
    instagram?: string;
    twitter?: string;
    whitepaper?: string;
    projectSite?: string;
  };

  @Column('varchar', {
    unique: false,
  })
  projectDescription!: string;

  @Column('numeric', {
    unique: false,
  })
  softCap!: number;

  @Column('numeric', {
    unique: false,
  })
  hardCap!: number;

  @Column('numeric', {
    unique: false,
  })
  raised!: number;

  @Column('varchar', {
    unique: false,
  })
  vesting!: string;

  @Column('varchar', {
    unique: false,
  })
  presaleCurrency!: string;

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
  presaleStartAt!: Date | null;

  @Column('timestamp', { nullable: true })
  presaleEndAt!: Date | null;

  @Column('jsonb', {
    unique: false,
  })
  tierCondition?: {
    tier: number;
    price: number;
    minAllocation: number;
    maxAllocation: number;
  }[];
}
