import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';

@Entity()
export class TwitterToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  twitterId!: string;

  @Column('varchar', { nullable: true })
  twitterUsername!: string | null;

  @Column('varchar')
  oauthAccessToken!: string;

  @Column('varchar')
  oauthAccessTokenSecret!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: User;
  @Column({ nullable: false })
  investorId?: number;
}
