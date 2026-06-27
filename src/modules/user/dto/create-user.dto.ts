import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ProfilePartDto } from './profile-part.dto';

export class CreateUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsUUID()
  institutionId!: string;

  @IsUUID()
  roleId!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  /** Profile data is REQUIRED when creating a user — auto-created via transaction. */
  @IsObject()
  @ValidateNested()
  @Type(() => ProfilePartDto)
  profile!: ProfilePartDto;
}
