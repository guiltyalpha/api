import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Event {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  title!: string | null;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  shortDescription!: string | null;

  @Column('varchar', {
    unique: false,
  })
  description!: string;

  @Column('varchar', {
    unique: true,
  })
  link!: string;

  @Column('boolean', { default: false })
  isBanner!: boolean;

  @CreateDateColumn()
  createdAt!: Date;
}
