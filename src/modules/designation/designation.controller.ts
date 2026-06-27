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
import { DesignationService } from './designation.service';
import { CreateDesignationDto } from './dto/create-designation.dto';
import { UpdateDesignationDto } from './dto/update-designation.dto';

@Controller('designation')
export class DesignationController {
  constructor(private readonly service: DesignationService) {}

  @Post()
  @ResponseMessage('Designation created successfully')
  create(@Body() dto: CreateDesignationDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Designations retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ResponseMessage('Designation retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Designation updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateDesignationDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Designation deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
