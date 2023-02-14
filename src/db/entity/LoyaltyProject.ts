import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Media } from './interfaces/media';
import { LoyaltyProjectProgress } from './LoyaltyProjectProgress';
import { LoyaltyTask } from './LoyaltyTask';
import { QuestProgress } from './QuestProgress';
import { TokensStorageHistory } from './TokensStorageHistory';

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
    nullable: true,
  })
  localizationId!: string;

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
  previewImage!: string;

  @Column('varchar', {
    unique: false,
    default: '',
  })
  projectDescription!: string;

  @Column('timestamp', { nullable: true })
  startAt!: Date;

  @Column('timestamp', { nullable: true })
  endAt!: Date;

  @Column('numeric', { default: 0 })
  tokensAmount!: number;

  @Column('boolean', { default: false })
  complited?: boolean;

  @OneToMany(() => LoyaltyTask, (lt) => lt.loyaltyProject)
  loyaltyTasks?: LoyaltyTask[];

  @OneToMany(() => LoyaltyProjectProgress, (lpp) => lpp.loyaltyProject)
  loyaltyProjectProgresses!: LoyaltyProjectProgress[];

  @OneToMany(() => QuestProgress, (qp) => qp.loyaltyProject)
  questProgresses!: QuestProgress[];

  @OneToMany(() => TokensStorageHistory, (tsh) => tsh.loyaltyProject)
  tokensStorageHistories!: TokensStorageHistory[];
}
