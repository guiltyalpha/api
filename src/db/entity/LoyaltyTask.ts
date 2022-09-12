import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, ManyToMany, JoinTable } from 'typeorm';
import { LoyaltyTaskType } from '../../admin/types/dto/loyalty/LoyaltyTaskDto';
import { LoyaltyTaskBody } from './interfaces/loyalty';
import { LoyaltyProject } from './LoyaltyProject';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';

@Entity()
export class LoyaltyTask {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  title!: string;

  @Column('numeric', {
    unique: false,
  })
  points!: number;

  @Column('timestamp')
  startAt!: Date;

  @Column('timestamp')
  endAt!: Date;

  @Column({ type: 'enum', enum: LoyaltyTaskType })
  type!: LoyaltyTaskType;

  @Column('jsonb', {
    unique: false,
  })
  body?: LoyaltyTaskBody;

  @ManyToOne(() => LoyaltyProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId!: number;

  @ManyToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyTasks, { nullable: false, onDelete: 'CASCADE' })
  @JoinTable()
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];
}
