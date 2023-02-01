import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Localization {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  objKey!: string;

  @Column('varchar', {
    unique: false,
    nullable: true,
  })
  body!: string | null;

  @Column('varchar', {
    unique: false,
  })
  lang!: string;

  @Column('varchar')
  objId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
