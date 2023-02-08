import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyProject } from './LoyaltyProject';
import { LoyaltyTask } from './LoyaltyTask';

@Entity()
export class Localization {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  objKey!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  body!: string | null;

  @Column('varchar', {
    unique: false,
  })
  lang!: string;

  @ManyToOne(() => LoyaltyTask, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyTask!: LoyaltyTask;
  @Column({ nullable: false })
  loyaltyTaskId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
