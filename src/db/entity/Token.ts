import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Investor } from './Investor';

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
    nullable: true,
  })
  logo!: string;

  @ManyToOne(() => Investor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: true })
  investorId!: number | null;
}
