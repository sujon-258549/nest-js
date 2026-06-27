import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { QueryDto } from '../../common/dto/query.dto';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RoleService } from './role.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('role')
@UseGuards(JwtAuthGuard)
export class RoleController {
  constructor(private readonly service: RoleService) {}

  @Post()
  @ResponseMessage('Role created successfully')
  create(@Body() dto: CreateRoleDto) {
    return this.service.create(dto);
  }

  @Get()
  @ResponseMessage('Roles retrieved successfully')
  findAll(
    @Query() query: QueryDto,
    @CurrentUser() currentUser: { role?: string },
  ) {
    return this.service.findAll(query, currentUser);
  }

  @Get(':id')
  @ResponseMessage('Role retrieved successfully')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Role updated successfully')
  update(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @ResponseMessage('Role deleted successfully')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Post(':id/permissions')
  @ResponseMessage('Permissions assigned successfully')
  assignPermissions(@Param('id') id: string, @Body() dto: AssignPermissionDto) {
    return this.service.assignPermissions(id, dto);
  }
}
