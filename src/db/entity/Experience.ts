import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Experience {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  name!: string;

  @Column({ type: 'numeric' })
  points!: number;

  @Column('jsonb', {
    unique: false,
    default: {},
  })
  body?: any;

  @Column('varchar', {
    unique: true,
  })
  type!: string;

  @UpdateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
