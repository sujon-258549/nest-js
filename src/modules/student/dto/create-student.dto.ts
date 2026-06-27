import { Type } from 'class-transformer';
import { IsObject, ValidateNested } from 'class-validator';
import { ProfilePartDto } from '../../user/dto/profile-part.dto';
import { StudentDataDto } from './student-data.dto';
import { UserPartDto } from './user-part.dto';

/**
 * Creates a Student in one transaction:
 *   1) User (auth)
 *   2) Profile (personal info)
 *   3) Student (academic + guardian)
 */
export class CreateStudentDto {
  @IsObject()
  @ValidateNested()
  @Type(() => UserPartDto)
  user!: UserPartDto;

  @IsObject()
  @ValidateNested()
  @Type(() => ProfilePartDto)
  profile!: ProfilePartDto;

  @IsObject()
  @ValidateNested()
  @Type(() => StudentDataDto)
  student!: StudentDataDto;
}
