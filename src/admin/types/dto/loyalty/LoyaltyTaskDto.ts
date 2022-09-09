export type CreateLoyaltyTaskDto = CreateVisitLinkLoyaltyTaskDto | CreateFullfiledLoyaltyTaskDto;

export type UpdateLoyaltyTaskDto = UpdateVisitLinkLoyaltyTaskDto | UpdateFullfiledLoyaltyTaskDto;

export enum LoyaltyTaskType {
  VisitLink = 'visitLink',
  Fullfiled = 'fullfiled',
}

abstract class CreatingLoyaltyTaskDto {
  title!: string;
  points!: number;
  startAt!: Date;
  endAt!: Date;
}

abstract class UpdatingLoyaltyTaskDto {
  title?: string | null;
  points?: number | null;
  startAt?: Date | null;
  endAt?: Date | null;
}

class CreateVisitLinkLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.VisitLink;
  link!: string;
}

class UpdateVisitLinkLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.VisitLink;
  link?: string;
}

class CreateFullfiledLoyaltyTaskDto extends CreatingLoyaltyTaskDto {
  type!: LoyaltyTaskType.Fullfiled;
  desciption!: string;
  answers!: Array<string>;
}

export class UpdateFullfiledLoyaltyTaskDto extends UpdatingLoyaltyTaskDto {
  type?: LoyaltyTaskType.Fullfiled;
  desciption?: string | null;
  answers?: Array<string> | null;
}
