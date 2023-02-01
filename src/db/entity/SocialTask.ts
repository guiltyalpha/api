import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { SocialMedia } from '../../shared/types/interfaces';
import { Project } from './Project';

@Entity()
export class SocialTask {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'enum', enum: SocialMedia })
  socialMedia!: SocialMedia;

  @Column('varchar', {
    unique: false,
  })
  taskTitle!: string;

  @Column('varchar', {
    unique: false,
  })
  taskDescription!: string;

  @Column('varchar', {
    unique: false,
  })
  actionTitle!: string;

  @Column('varchar', {
    unique: false,
  })
  actionLink!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Project, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  project!: Project;
  @Column({ nullable: false })
  projectId!: number;
}
