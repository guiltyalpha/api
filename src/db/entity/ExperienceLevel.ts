import { Column, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class ExperienceLevel {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
  })
  name!: string;

  @Column('numeric')
  pointsFrom!: number;

  @Column('numeric')
  pointsTo!: number;

  @Column('numeric')
  level!: number;

  @UpdateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
