import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { QueryDto } from '../../common/dto/query.dto';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileService } from './profile.service';

@Controller('profile')
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  @Post()
  @ResponseMessage('Profile created successfully')
  create(@Body() dto: CreateProfileDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Profiles retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.service.findAll(query);
  }

  @Get('user/:userId')
  @ResponseMessage('Profile retrieved by userId')
  findByUserId(@Param('userId') userId: string) {
    return this.service.findByUserId(userId);
  }

  @Get(':id')
  @ResponseMessage('Profile retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Profile updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateProfileDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Profile deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
