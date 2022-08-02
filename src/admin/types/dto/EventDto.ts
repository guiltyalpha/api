export class CreateEventDto {
  title!: string | null;
  shortDescription!: string | null;
  description!: string;
  link!: string;
  status?: boolean | null;
}

export class UpdateEventDto {
  title?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  link?: string | null;
  status?: boolean | null;
}
