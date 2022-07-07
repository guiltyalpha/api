import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Candidate } from './Candidate';
import { Participation } from './Participation';

@Entity()
export class Investor {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  wallet!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Candidate, (c) => c.investor)
  candidate?: Candidate[];

  @OneToMany(() => Participation, (c) => c.investor)
  participation?: Participation[];

  // @Column('varchar', {
  //   unique: false,
  // })
  // firstName?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // lastName?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // bio?: string | undefined;

  // @Column('varchar', {
  //   unique: false,
  // })
  // avatar?: string | undefined;

  // @Column('jsonb', {
  //   unique: false,
  // })
  // media?: Record<string, string>;
}
