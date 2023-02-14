import { Column, Entity, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Token } from './Token';
import { Reward } from './Reward';

@Entity()
export class TokenAmountReward {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('numeric', {
    nullable: false,
  })
  amount!: number;

  @ManyToOne(() => Token, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  token!: Token;
  @Column({ nullable: false })
  tokenId!: number;

  @ManyToOne(() => Reward, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  reward!: Reward;
  @Column({ nullable: false })
  rewardId!: number;
}
