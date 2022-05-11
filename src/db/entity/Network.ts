import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Project } from './Project';

@Entity()
export class Network {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  networkName!: Project['network'];

  @Column('numeric', {
    unique: false,
    default: 0,
  })
  chainId!: number;

  @Column('varchar', {
    unique: false,
  })
  icon!: string;

  @Column('varchar', {
    unique: false,
  })
  rpcUrl!: string;

  @Column('varchar', {
    unique: false,
  })
  blockExplorer!: string;

  @Column('varchar', {
    unique: false,
  })
  currencySymbol!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
