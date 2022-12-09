import { Column, JoinColumn, Entity, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { LoyaltyProject } from './LoyaltyProject';

@Entity()
export class LoyaltyProjectTokensEarnRule {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric')
  startPlace!: number;

  @Column('numeric')
  endPlace!: number;

  @Column('numeric')
  profit!: number;

  @OneToOne(() => LoyaltyProject, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject?: LoyaltyProject;
  @Column({ nullable: false })
  loyaltyProjectId?: number;
}
