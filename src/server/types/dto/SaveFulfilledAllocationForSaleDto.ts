import { Expose } from 'class-transformer';
import { IsNumber, Min } from 'class-validator';

export class SaveFulfilledAllocationForSaleDto {
  @Expose()
  @Min(0)
  @IsNumber()
  fulfilledAllocation!: number;
}
