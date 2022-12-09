import { Column, OneToMany, Entity, PrimaryGeneratedColumn } from 'typeorm';

import { LoyaltyProject } from './LoyaltyProject';
import { TokensStorage } from './TokensStorage';

@Entity()
export class Token {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  symbol!: string;

  @Column('varchar')
  name?: string;

  @OneToMany(() => LoyaltyProject, (lp) => lp.token)
  loyaltyProjects!: LoyaltyProject[];

  @OneToMany(() => TokensStorage, (ts) => ts.token)
  tokensStorage!: TokensStorage[];
}
