import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ExperienceTask } from './ExperienceTask';
import { Investor } from './Investor';

@Entity()
export class ExperienceProgress {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  type!: string;

  @Column('numeric')
  earnedPoints!: number;

  @Column('jsonb', {
    unique: false,
    default: {},
  })
  body: any;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ExperienceTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  ExperienceTask!: ExperienceTask;
  @Column({ nullable: false })
  experienceTaskId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  Investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;
}
