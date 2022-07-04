export class CreateHeroSectionDto {
  image!: string;
  description!: string;
  priorityNumber!: number;
  projectId!: number;
}

export class UpdateHeroSectionDto {
  image?: string;
  description?: string;
  priorityNumber?: number;
  status?: boolean;
  projectId?: number;
}
