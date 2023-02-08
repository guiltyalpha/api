export class CreateLocalizationDto {
  body: string | null | undefined;
  taskId!: number;
  language!: string;
}
