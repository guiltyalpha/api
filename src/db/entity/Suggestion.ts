import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { encrypt } from '../helpers';

@Entity()
export class Suggestion {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  desciption!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
    transformer: encrypt,
  })
  email!: string;
}
