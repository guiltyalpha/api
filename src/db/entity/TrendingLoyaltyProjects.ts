import { Column, JoinColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { QuestProject } from './QuestProject';

@Entity()
export class TrendingLoyaltyProjects {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => QuestProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: QuestProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @UpdateDateColumn()
  updatedDate!: Date;
}
