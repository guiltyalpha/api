export type CreateLoyaltyTaskDto = CreateVisitLinkLoyaltyTaskDto | CreateFullfiledLoyaltyTaskDto;

export enum LoyaltyTaskType {
  VisitLink = 'visitLink',
  Fullfiled = 'fullfiled',
}

export abstract class LoyaltyTaskDto {
  title!: string;
  points!: number;
  startAt!: Date;
  endAt!: Date;
}

export class CreateVisitLinkLoyaltyTaskDto extends LoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
}

export class CreateFullfiledLoyaltyTaskDto extends LoyaltyTaskDto {
  type!: LoyaltyTaskType.Fullfiled;
  desciption!: string;
  answers!: Array<string>;
}
