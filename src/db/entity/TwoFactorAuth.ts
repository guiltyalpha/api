import { Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { encrypt } from '../helpers';

import { User } from './User';

@Entity()
export class TwoFactorAuth {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('boolean', { default: false })
  confirmed!: boolean;

  @Column('varchar', {
    transformer: encrypt,
  })
  phoneNumber!: string;

  @OneToOne(() => User, { nullable: false, cascade: true, eager: true, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: User;
  @Column({ nullable: false })
  investorId!: number;
}
