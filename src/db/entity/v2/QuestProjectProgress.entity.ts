import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../User';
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

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;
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
