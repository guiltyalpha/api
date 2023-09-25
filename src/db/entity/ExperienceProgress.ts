import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Experience } from './Experience';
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

  @ManyToOne(() => Experience, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  Experience!: Experience;
  @Column({ nullable: false })
  experienceId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  Investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;
}
