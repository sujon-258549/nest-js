import { IsOptional, IsString, MinLength } from 'class-validator';

export class UpdatePermissionDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  module?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  action?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
