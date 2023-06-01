import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Token {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  name!: string;

  @Column('varchar', {
    unique: false,
  })
  symbol!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  logo!: string;
}
