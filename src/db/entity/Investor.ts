import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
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

  @Column()
  @Generated('uuid')
  nonce!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => Candidate, (c) => c.investor)
  candidate?: Candidate[];

  @OneToMany(() => Participation, (c) => c.investor)
  participation?: Participation[];
}
