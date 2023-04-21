import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { QuestProject } from './QuestProject';

@Entity()
export class PartnerProject {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  name!: string;

  @Column('varchar', {
    unique: false,
  })
  logo!: string;

  @Column('boolean', { default: true })
  verificationIcon!: boolean;

  @ManyToMany(() => QuestProject, (questProject) => questProject.partnerProjects)
  questProjects!: QuestProject[];
}

