import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Project } from './Project';

@Entity()
export class DeployHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  transactionHash!: string;

  @Column('boolean', { default: false })
  status!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Project, { nullable: false, cascade: true })
  @JoinColumn()
  project?: Project;
  @Column({ nullable: false })
  projectId?: number;
}
