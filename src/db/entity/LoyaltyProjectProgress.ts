import {
  Column,
  JoinColumn,
  CreateDateColumn,
  Entity,
  ManyToOne,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
// import { LoyaltyTask } from './LoyaltyTask';
import { Investor } from './Investor';
import { LoyaltyProject } from './LoyaltyProject';

@Entity()
export class LoyaltyProjectProgress {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  earnedPoints!: number;

  @ManyToOne(() => LoyaltyProject, (lp) => lp.loyaltyProjectProgresses)
  @JoinColumn({ name: 'loyalty_project_id' })
  loyaltyProject!: LoyaltyProject;

  @ManyToOne(() => Investor, (ivnvestor) => ivnvestor.loyaltyProjectProgresses)
  @JoinColumn({ name: 'investor_id' })
  investor!: Investor;

  //   @ManyToMany(() => LoyaltyTask)
  //   @JoinTable()
  //   loyaltyTasks: LoyaltyTask[];
}
