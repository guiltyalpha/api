import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';

@Entity()
export class TelegramUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  telegramId!: string;

  @Column('varchar', { nullable: true })
  telegramUsername!: string | null;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: User;
  @Column({ nullable: false })
  investorId?: number;
}
