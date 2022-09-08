import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Media } from './interfaces/media';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';

@Entity()
export class LoyaltyProject {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    nullable: true,
  })
  linkTitle!: string;

  @Column('varchar', {
    unique: false,
  })
  shortDescription!: string;

  @Column('varchar', {
    unique: false,
  })
  projectName!: string;

  @Column('varchar', {
    unique: false,
  })
  backgroundImage?: string | null;

  @Column('varchar', {
    unique: false,
  })
  avatar?: string | null;

  @Column('varchar', {
    unique: false,
  })
  previewImage!: string;

  @Column('jsonb', {
    unique: false,
  })
  media?: Media;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('timestamp', { nullable: true })
  startAt!: Date;

  @Column('timestamp', { nullable: true })
  endAt!: Date;

  // @OneToMany(() => LoyaltyTask, (t) => lt.project)
  // loyaltyTasks!: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.investor)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];
}
