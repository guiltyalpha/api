import { Column, ManyToOne, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Investor } from './Investor';
import { Token } from './Token';

@Entity()
export class TokensStorage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  tokenSymbol!: string;

  @Column('varchar')
  tokenName?: string;

  @Column('varchar')
  amount!: string;

  @OneToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: Investor;
  @Column({ nullable: false })
  investorId?: number;

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: false })
  tokenId!: number;
}
