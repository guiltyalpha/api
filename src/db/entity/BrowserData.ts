import { Json } from 'aws-sdk/clients/robomaker';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { AnalyticsEvent } from './AnalyticsEvent';

@Entity()
export class BrowserData {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  cookie_ag!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  ip_address?: string | null;

  @Column('varchar', {
    unique: false,
  })
  country?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  lang?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  timezone?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  user_agent?: Json | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => AnalyticsEvent, (analyticsEvent) => analyticsEvent.browserData)
  analyticsEvents!: AnalyticsEvent[];
}
