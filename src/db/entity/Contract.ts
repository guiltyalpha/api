import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Investor } from './Investor';
import { TokenType } from '../types/interfaces/loyalty';
import { TokenStandardDto } from '../types/interfaces/contractDto';

@Entity()
export class Contract {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    nullable: false,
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
  logo!: string | null;

  @Column('varchar', {
    nullable: true,
  })
  chainId!: string;

  @Column('boolean', { default: false })
  isVerified!: boolean;

  @Column('varchar', {
    nullable: true,
    default: null,
  })
  address!: string | null;

  @Column('varchar', {
    nullable: true,
  })
  standard!: TokenStandardDto;

  @Column('int', {
    nullable: true,
    default: null,
  })
  decimals?: number | null;

  @Column({ type: 'varchar', enum: TokenType })
  type!: TokenType;

  @ManyToOne(() => Investor, { nullable: false, cascade: false })
  @JoinColumn()
  investor!: Investor;
  @Column({ nullable: true })
  investorId!: number | null;

  @Column({
    type: 'jsonb',
    nullable: false,
    default: {
      scores: 0,
      votes: {
        up: 0,
        down: 0,
      },
      isContractVerified: false,
      isHoneypot: false,
      tax: {
        buy: 0,
        sell: 0,
      },
      description: '',
      auditsLink: '',
    },
  })
  metadata: {
    scores: number;
    votes: {
      up: number;
      down: number;
    };
    isContractVerified: boolean;
    isHoneypot: boolean;
    tax: {
      buy: number;
      sell: number;
    };
    description: string;
    auditsLink: string;
  };
}
