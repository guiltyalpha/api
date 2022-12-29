import { Column, ManyToOne, Entity, JoinColumn, OneToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { Investor } from './Investor';
import { Token } from './Token';
import { TokensStorageHistory } from './TokensStorageHistory';

@Entity()
export class TokensStorage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', { default: 0 })
  amount!: number;

  @OneToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: Investor;
  @Column({ nullable: false })
  investorId?: number;

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.tokenSotrage)
  tokensStorageHistory!: TokensStorageHistory[];

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: false })
  tokenId!: number;
}
