import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Event {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  title!: string;

  @Column('varchar', {
    unique: false,
  })
  shortDescription!: string;

  @Column('varchar', {
    unique: false,
  })
  description!: string;

  @Column('varchar', {
    unique: false,
  })
  link!: string;

  @Column('boolean', { default: false })
  status!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
