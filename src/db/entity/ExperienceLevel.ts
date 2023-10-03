import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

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

  @Column('numeric', {
    nullable: true,
    default: 0,
  })
  bonusLuckyDrawPercentage!: number | null;

  @Column('numeric', {
    unique: true,
  })
  level!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
