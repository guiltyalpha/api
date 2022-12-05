import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { BrowserData } from './BrowserData';
import { PersonalData } from './PersonalData';

@Entity()
export class AnalyticsEvent {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  type!: string | null;

  @Column('varchar', {
    unique: false,
  })
  cookie_ag!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  cookie_ga?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  from_address?: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  previous_page!: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  current_page!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => BrowserData, (browserData) => browserData.analyticsEvents)
  @JoinColumn({ name: 'browser_data_id' })
  browserData!: BrowserData;

  @ManyToOne(() => PersonalData, (personalData) => personalData.analyticsEvents)
  @JoinColumn({ name: 'personal_data_id' })
  personalData!: PersonalData;
}
