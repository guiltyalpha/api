import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { TokenAmountReward } from './TokenAmountReward';

@Entity()
export class Token {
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
  })
  logo!: string;

  @OneToMany(() => TokenAmountReward, (r) => r.reward)
  tokenAmountReward!: TokenAmountReward[];
}
