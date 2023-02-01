import { Column, Entity, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { ReferralInfo } from './ReferralInfo';

@Entity()
export class ReferralRanksRule {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar')
  name!: string;

  @Column('numeric')
  tokensFrom!: number;

  @Column('numeric')
  profit!: number;

  @OneToMany(() => ReferralInfo, (ri) => ri.referralRanksRule)
  referralInfos!: ReferralInfo[];
}
