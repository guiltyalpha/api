import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { QuestTokenEntity } from './QuestToken.entity';
import { QuestRewardEntity } from './QuestReward.entity';

@Entity()
export class QuestTokenAmountRewardEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    nullable: false,
  })
  amount!: number;

  @ManyToOne(() => QuestTokenEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: QuestTokenEntity;
  @Column({ nullable: false })
  tokenId!: number;

  @ManyToOne(() => QuestRewardEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  reward!: QuestRewardEntity;
  @Column({ nullable: false })
  rewardId!: number;
}
