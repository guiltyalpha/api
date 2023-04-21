import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { QuestTokenAmountRewardEntity } from './QuestTokenAmountReward.entity';

@Entity()
export class QuestTokenEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  name!: string;

  @Column('varchar', {
    unique: false,
  })
  symbol!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  logo!: string;

  @OneToMany(() => QuestTokenAmountRewardEntity, (tar) => tar.token)
  tokenAmountRewards?: QuestTokenAmountRewardEntity[];
}
