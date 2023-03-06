import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { LoyaltyProject } from './LoyaltyProject';

@Entity()
export class PartnerProject {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', {
    unique: false,
  })
  name!: string;

  @Column('varchar', {
    unique: false,
  })
  logo!: string;

  @Column('boolean', { default: true })
  verificationIcon!: boolean;

  @ManyToMany(() => LoyaltyProject, (loyaltyProject) => loyaltyProject.partnerProjects)
  loyaltyProjects!: LoyaltyProject[];
}
