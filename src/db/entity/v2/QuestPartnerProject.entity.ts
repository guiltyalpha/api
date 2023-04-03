import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { QuestProjectEntity } from './QuestProject.entity';

@Entity()
export class QuestPartnerProjectEntity {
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

  @ManyToMany(() => QuestProjectEntity, (questProject) => questProject.partnerProjects)
  questProjects!: QuestProjectEntity[];
}
