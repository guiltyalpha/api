import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class IDO {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('int', {
    unique: false,
  })
  name!: number;
}
