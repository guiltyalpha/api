import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { encrypt } from '../helpers';

import { User } from './User';

@Entity()
export class EmailUser {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    transformer: encrypt,
  })
  email!: string;

  @Column('varchar', {
    transformer: encrypt,
  })
  password!: string;

  @Column('boolean', { default: false })
  confirmed!: boolean;

  @Column('boolean', { default: false })
  isResetPasswordVerified!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => User, { nullable: true, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor?: User;
  @Column({ nullable: true })
  investorId?: number;
}
