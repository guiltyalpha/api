import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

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
