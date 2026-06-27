import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreatePermissionDto {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsString()
  @MinLength(2)
  module!: string;

  @IsString()
  @MinLength(2)
  action!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
