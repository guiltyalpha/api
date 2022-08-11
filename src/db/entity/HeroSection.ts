import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { Project } from './Project';

@Entity()
export class HeroSection {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  image!: string;

  @Column('varchar', {
    unique: false,
  })
  description!: string;

  @Column('boolean', { default: false })
  status!: boolean;

  @Column('numeric', { default: 1 })
  priorityNumber!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToOne(() => Project, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  project?: Project;
  @Column({ nullable: false })
  projectId?: number;
}
