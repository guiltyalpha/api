import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Network {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  networkName!:
    | 'BSC'
    | 'ETH'
    | 'RINKEBY'
    | 'BSC_TEST'
    | 'FUJI'
    | 'AVALANCHE'
    | 'POLYGON'
    | 'MUMBAI'
    | 'HARMONY'
    | 'HARMONY_TEST';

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
