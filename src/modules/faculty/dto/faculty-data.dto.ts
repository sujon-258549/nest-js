import { Type } from 'class-transformer';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { FacultyStatus, FacultyType } from '@prisma/client';

/** Faculty professional fields — used inside CreateFacultyDto.faculty */
export class FacultyDataDto {
  @IsString()
  @MinLength(1)
  facultyId!: string;

  @Type(() => Date)
  @IsDate()
  joiningDate!: Date;

  @IsEnum(FacultyType)
  facultyType!: FacultyType;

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
