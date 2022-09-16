import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Investor } from './Investor';

@Entity()
export class TwitterToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  twitterId!: string;

  @Column('varchar')
  accessToken!: string;

  @Column('varchar')
  refreshToken!: string;

  @Column({ type: 'numeric', unique: false })
  expiredIn!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => Investor, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: Investor;
  @Column({ nullable: false })
  investorId?: number;
}
