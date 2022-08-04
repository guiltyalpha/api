import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { encrypt } from '../helpers';

import { Investor } from './Investor';
import { Project } from './Project';

@Index(['projectId', 'investorId'], { unique: true })
@Entity()
export class Candidate {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    transformer: encrypt,
  })
  fullName!: string;

  @Column('varchar', {
    unique: false,
    transformer: encrypt,
  })
  email!: string;

  @Column('varchar', {
    unique: false,
    transformer: encrypt,
  })
  twitter!: string;

  @Column('varchar', {
    unique: false,
    transformer: encrypt,
  })
  telegram!: string;

  @Column('boolean', { default: true })
  isWhitelisted!: boolean;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: Project;
  @Column({ nullable: false })
  projectId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
