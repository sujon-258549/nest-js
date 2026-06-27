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
import { CreateInstitutionTypeDto } from './dto/create-institution-type.dto';
import { UpdateInstitutionTypeDto } from './dto/update-institution-type.dto';
import { InstitutionTypeService } from './institution-type.service';

@Controller('institution-type')
export class InstitutionTypeController {
  constructor(private readonly service: InstitutionTypeService) {}

  @Post()
  @ResponseMessage('Institution type created successfully')
  create(@Body() dto: CreateInstitutionTypeDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Institution types retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ResponseMessage('Institution type retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Institution type updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateInstitutionTypeDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Institution type deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
