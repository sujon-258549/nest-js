import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { FacultyStatus, FacultyType } from '@prisma/client';

export class UpdateFacultyDto {
  @IsOptional()
  @IsUUID()
  designationId?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  joiningDate?: Date;

  @IsOptional()
  @IsEnum(FacultyType)
  facultyType?: FacultyType;

  @IsOptional()
  @IsString()
  department?: string;

  @IsOptional()
  @IsString()
  qualification?: string;

  @IsOptional()
  @IsString()
  specialization?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  experienceYears?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  basicSalary?: number;

  @IsOptional()
  @IsString()
  bankName?: string;

  @IsOptional()
  @IsString()
  bankAccount?: string;

  @IsOptional()
  @IsString()
  bankBranch?: string;

  @IsOptional()
  @IsString()
  panNumber?: string;

  @IsOptional()
  @IsEnum(FacultyStatus)
  status?: FacultyStatus;
}
