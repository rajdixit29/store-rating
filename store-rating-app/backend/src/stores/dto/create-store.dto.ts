import { IsEmail, IsOptional, IsString, IsUUID, Length, MaxLength } from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @Length(20, 60, { message: 'Store name must be between 20 and 60 characters' })
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MaxLength(400)
  address: string;

  @IsOptional()
  @IsUUID()
  ownerId?: string;
}
