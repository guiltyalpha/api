import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CheckedTwitterUsersStatsHistory } from './CheckedTwitterUsersStatsHistory';

@Entity()
export class CheckedTwitterUsers {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  twitterId!: string;

  @Column('numeric', {
    unique: false,
  })
  score!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => CheckedTwitterUsersStatsHistory, (s) => s.checkedTwitterUsers)
  checkedTwitterUsersStatsHistory?: CheckedTwitterUsersStatsHistory[];
}
