import { Column, JoinColumn, Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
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
}
