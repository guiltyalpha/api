import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { constants } from '../../shared/constants';

@Entity()
export class AuthToken {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: true,
    length: constants.authTokenLength,
  })
  token!: string;

  @Column({ type: 'timestamp' })
  activedTo!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}
