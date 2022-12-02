import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class CheckedTwitterUsers {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  twitterId!: string;

  @Column('numeric', {
    unique: false,
  })
  score!: number;

  @CreateDateColumn()
  createdAt!: Date;
}
