import { IsString, Length } from 'class-validator';
export class UpdateAddressDto {
  @IsString() @Length(5, 1000) address!: string;
}
