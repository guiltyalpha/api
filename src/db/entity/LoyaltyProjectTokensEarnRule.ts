import { Column, JoinColumn, Entity, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';

import { LoyaltyProjectTokensEarnRuleBody } from '../../shared/interfaces/loyalty';

@Entity()
export class LoyaltyProjectTokensEarnRule {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    unique: true,
    nullable: false,
  })
  totalUsers!: number;

  @Column('jsonb', {
    unique: false,
  })
  rules!: LoyaltyProjectTokensEarnRuleBody[];
}
