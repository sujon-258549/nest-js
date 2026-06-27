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
import { CreateFacultyDto } from './dto/create-faculty.dto';
import { UpdateFacultyDto } from './dto/update-faculty.dto';
import { FacultyService } from './faculty.service';

@Controller('faculty')
export class FacultyController {
  constructor(private readonly service: FacultyService) {}

  @Post()
  @ResponseMessage('Faculty created successfully')
  create(@Body() dto: CreateFacultyDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Faculty list retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ResponseMessage('Faculty retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Faculty updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateFacultyDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Faculty deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
