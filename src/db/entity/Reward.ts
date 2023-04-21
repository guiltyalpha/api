import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { QuestProject } from './QuestProject';
import { TokenAmountReward } from './TokenAmountReward';

@Entity()
export class Reward {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    nullable: false,
  })
  startPlace!: number;

  @Column('numeric', {
    nullable: false,
  })
  endPlace!: number;

  @Column('boolean', {
    nullable: false,
    default: false,
  })
  whitelisting!: boolean;

  @ManyToOne(() => QuestProject, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  loyaltyProject?: QuestProject;
  @Column({ nullable: true })
  loyaltyProjectId?: number;

  @OneToMany(() => TokenAmountReward, (tar) => tar.reward)
  tokenAmountRewards!: TokenAmountReward[];
}
