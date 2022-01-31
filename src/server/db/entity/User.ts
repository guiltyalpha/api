import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  firstName?: string | undefined;

  @Column('varchar', {
    unique: false,
  })
  lastName?: string | undefined;

  @Column('varchar', {
    unique: false,
  })
  bio?: string | undefined;

  @Column('varchar', {
    unique: false,
  })
  avatar?: string | undefined;

  @Column('jsonb', {
    unique: false,
  })
  media?: Record<string, string>;
}
