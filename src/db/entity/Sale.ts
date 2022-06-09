import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { DeployHistory } from './DeployHistory';
import { Project } from './Project';

@Entity()
export class Sale {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  tokenHolder!: string;

  @Column('int', {
    unique: false,
  })
  totalSupply!: number;

  @Column('varchar', {
    unique: false,
  })
  headImage!: string;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  hardCap!: number | null;

  @Column('jsonb', {
    unique: false,
    default: [100, 0],
  })
  vesting!: number[];

  @Column('numeric', {
    unique: false,
  })
  minAllocation!: number;

  @Column('numeric', {
    unique: false,
  })
  maxAllocation!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  pricePerToken!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  gasLimit!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  gasPrice!: number;

  @Column('boolean', { default: false })
  hideAllocation!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column('timestamp', { nullable: true })
  deletedAt!: Date | null;

  @OneToMany(() => DeployHistory, (s) => s.sale)
  deploys!: DeployHistory[];

  @Column('boolean', { default: false })
  handled!: boolean;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  generatedTokenDecimals!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  generatedStableDecimals!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  exchangeRate!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  minTokenPart!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  fulfilledAllocation!: number;

  @Column('timestamp', {
    unique: false,
    default: 'now()',
  })
  fulfilledAllocationTimestamp!: Date;

  @ManyToOne(() => Project, { nullable: false, cascade: true })
  @JoinColumn()
  project!: Project;
  @Column({ nullable: false })
  projectId!: number;
}
