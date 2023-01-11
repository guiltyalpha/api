import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyProjectTokensEarnRuleBody } from './interfaces/loyaltyProjectTokensEarnRuleBody';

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
