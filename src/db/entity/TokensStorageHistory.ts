import { Column, ManyToOne, Entity, JoinColumn, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

import { TokensStorage } from './TokensStorage';
// import { Token } from './Token';
import { QuestProject } from './QuestProject';
import { TokensStorageHistoryTypes } from '../../shared/types/interfaces';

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

  @ManyToOne(() => QuestProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject?: QuestProject;
  @Column({ nullable: true })
  loyaltyProjectId?: number;

  @CreateDateColumn()
  createdAt!: Date;
}
