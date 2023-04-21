import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { QuestProjectEntity } from './QuestProject.entity';
import { QuestTokenAmountRewardEntity } from './QuestTokenAmountReward.entity';

@Entity()
export class QuestRewardEntity {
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

  @ManyToOne(() => QuestProjectEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  questProject?: QuestProjectEntity;
  @Column({ nullable: true })
  questProjectId?: number;

  @OneToMany(() => QuestTokenAmountRewardEntity, (tar) => tar.reward)
  tokenAmountRewards!: QuestTokenAmountRewardEntity[];
}
