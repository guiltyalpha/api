import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { encrypt } from '../helpers';

import { AnalyticsEvent } from './AnalyticsEvent';

@Entity()
export class PersonalData {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  cookie_ag!: string;

  @Column('varchar', {
    nullable: true,
  })
  wallet_connected?: boolean | null;

  @Column('varchar', {
    nullable: true,
  })
  wallet_verifyed?: boolean | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  wallet_type?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
    transformer: encrypt,
  })
  wallet_address?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
    transformer: encrypt,
  })
  email?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  push_notofocation_id?: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => AnalyticsEvent, (analyticsEvent) => analyticsEvent.personalData)
  analyticsEvents!: AnalyticsEvent[];
}
