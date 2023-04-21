import { Column, Entity, JoinColumn, OneToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';
import { TokensStorageHistory } from './TokensStorageHistory';

@Entity()
export class TokensStorage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', { default: 0 }) // TODO: Remove after rewards feature relise
  amount!: number;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: User;
  @Column({ nullable: false })
  investorId?: number;

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.tokenSotrage)
  tokensStorageHistory!: TokensStorageHistory[];
}
