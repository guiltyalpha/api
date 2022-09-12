import { Column, JoinColumn, Entity, ManyToOne, JoinTable, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
// import { LoyaltyTask } from './LoyaltyTask';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';
import { LoyaltyTask } from './LoyaltyTask';

@Entity()
export class LoyaltyProjectProgress {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints!: number;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: false })
  investorId!: number;

  @ManyToMany(() => LoyaltyTask, (lt) => lt.loyaltyProjectProgresses, { nullable: false, onDelete: 'CASCADE' })
  @JoinTable()
  loyaltyTasks!: LoyaltyTask[];
}
