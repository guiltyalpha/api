import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';

@Entity('discord_user')
export class DiscordUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  discordId!: string;

  @Column('varchar', { nullable: true })
  discordUsername!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: User;
  @Column({ nullable: false })
  investorId!: number;
}
