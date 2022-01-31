import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class IDO {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  name!: number;

  @Column('jsonb', {
    unique: false,
  })
  media?: Record<string, string>;
}
