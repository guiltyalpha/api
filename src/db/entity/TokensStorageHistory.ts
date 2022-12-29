import { Column, ManyToOne, Entity, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

import { TokensStorage } from './TokensStorage';
import { Token } from './Token';
import { LoyaltyProject } from './LoyaltyProject';
import { TokensStorageHistoryTypes } from '../../shared/interfaces/index';

@Entity()
export class TokensStorageHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', { default: 0 })
  amount!: number;

  @Column({ type: 'enum', enum: TokensStorageHistoryTypes })
  type!: TokensStorageHistoryTypes;

  @ManyToOne(() => TokensStorage, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  tokenSotrage?: TokensStorage;
  @Column({ nullable: false })
  tokenSotrageId?: number;

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: false })
  tokenId!: number;

  @ManyToOne(() => LoyaltyProject, { onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject!: LoyaltyProject;
  @Column()
  loyaltyProjectId!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
