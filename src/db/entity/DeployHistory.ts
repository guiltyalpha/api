import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { Sale } from './Sale';

@Entity()
export class DeployHistory {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  transactionHash!: string;

  @Column('boolean', { default: false })
  status!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @ManyToOne(() => Sale, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn()
  sale?: Sale;
  @Column({ nullable: false })
  saleId?: number;
}
