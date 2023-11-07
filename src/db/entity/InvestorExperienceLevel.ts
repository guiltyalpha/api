import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { ExperienceLevel } from './ExperienceLevel';
import { Investor } from './Investor';

@Entity({ name: 'investor_experience_level' })
@Index(['investorId', 'experienceLevelId'], { unique: true })
export class InvestorExperienceLevel {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: Investor;
  @Column({ nullable: true })
  investorId?: number;

  @ManyToOne(() => ExperienceLevel, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  experienceLevel?: ExperienceLevel;
  @Column({ nullable: true })
  experienceLevelId?: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
