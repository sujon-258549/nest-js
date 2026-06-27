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
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { UpdateInstitutionDto } from './dto/update-institution.dto';
import { InstitutionService } from './institution.service';

@Controller('institution')
export class InstitutionController {
  constructor(private readonly service: InstitutionService) {}

  @Post()
  @ResponseMessage('Institution created successfully')
  create(@Body() dto: CreateInstitutionDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Institutions retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @ResponseMessage('Institution retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Institution updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateInstitutionDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Institution deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
