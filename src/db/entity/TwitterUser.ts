import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './User';

@Entity('twitter_user')
export class TwitterUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  twitterId!: string;

  @Column('varchar', {
    nullable: true,
  })
  twitterUsername!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  user!: User;
  @Column({ nullable: false })
  userId!: number;
}
