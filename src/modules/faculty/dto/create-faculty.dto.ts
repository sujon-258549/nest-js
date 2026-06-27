import { Type } from 'class-transformer';
import { IsObject, ValidateNested } from 'class-validator';
import { ProfilePartDto } from '../../user/dto/profile-part.dto';
import { UserPartDto } from '../../student/dto/user-part.dto';
import { FacultyDataDto } from './faculty-data.dto';

/**
 * Creates a Faculty member in one transaction:
 *   1) User (auth)
 *   2) Profile (personal info — designation set here)
 *   3) Faculty (professional + salary)
 */
export class CreateFacultyDto {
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
  @Type(() => FacultyDataDto)
  faculty!: FacultyDataDto;
}
