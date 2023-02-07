import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CheckedTwitterUsersStatsHistory } from './CheckedTwitterUsersStatsHistory';

@Entity()
export class CheckedTwitterUsers {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  twitterId!: string;

  @Column('numeric', {
    unique: false,
    nullable: true,
  })
  score!: number | null;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => CheckedTwitterUsersStatsHistory, (s) => s.checkedTwitterUsers)
  checkedTwitterUsersStatsHistory?: CheckedTwitterUsersStatsHistory[];
}
