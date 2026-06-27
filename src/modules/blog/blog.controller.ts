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
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @Post()
  @ResponseMessage('Blog created successfully')
  create(@Body() dto: CreateBlogDto) {
    return this.blogService.create(dto);
  }

  @Get()
  @ResponseMessage('Blogs retrieved successfully')
  findAll(@Query() query: QueryDto) {
    return this.blogService.findAll(query);
  }

  @Get(':id')
  @ResponseMessage('Blog retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.blogService.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Blog updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateBlogDto) {
    return this.blogService.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Blog deleted successfully')
  remove(@Param('id') id: string) {
    return this.blogService.remove(id);
  }
}
