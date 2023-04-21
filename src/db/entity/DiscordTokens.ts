import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';

@Entity()
export class DiscordToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  discordId!: string;

  @Column('varchar', { nullable: true })
  discordUsername!: string;

  @Column('varchar')
  accessToken!: string;

  @Column('varchar')
  refreshToken!: string;

  @Column({ type: 'numeric', unique: false })
  expiredIn!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: User;
  @Column({ nullable: false })
  investorId?: number;
}
