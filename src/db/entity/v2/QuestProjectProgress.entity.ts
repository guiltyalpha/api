import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Investor } from '../Investor';
import { QuestProjectEntity } from './QuestProject.entity';

@Entity()
export class QuestProjectProgressEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints!: number;

  @ManyToOne(() => QuestProjectEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProject!: QuestProjectEntity;
  @Column({ nullable: false })
  questProjectId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  user!: Investor;
  @Column({ nullable: false })
  userId!: number;

  // @Column('jsonb', {
  //   unique: false,
  // })
  // completedLoyaltyTasks!: CompletedLoyaltyTasks;

  @UpdateDateColumn()
  updatedDate!: Date;

  // @OneToMany(() => Suggestion, (s) => s.investor)
  // suggestions!: Suggestion[];
}
