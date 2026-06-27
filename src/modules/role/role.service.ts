import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { AssignPermissionDto } from './dto/assign-permission.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { ROLE_SEARCH_FIELDS } from './role.constant';

@Injectable()
export class RoleService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateRoleDto) {
    return this.prisma.role.create({ data: dto });
  }

  async findAll(query: QueryDto, currentUser?: { role?: string }) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...ROLE_SEARCH_FIELDS],
    });

    if (currentUser?.role !== 'HEAD_OF_SUPER_ADMIN') {
      where.name = { not: 'HEAD_OF_SUPER_ADMIN' };
    }

    const [data, total] = await Promise.all([
      this.prisma.role.findMany({
        where,
        include: { permissions: { include: { permission: true } } },
        skip,
        take,
        orderBy,
      }),
      this.prisma.role.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const role = await this.prisma.role.findUnique({
      where: { id },
      include: { permissions: { include: { permission: true } } },
    });
    if (!role) throw new NotFoundException(`Role ${id} not found`);
    return role;
  }

  async update(id: string, dto: UpdateRoleDto) {
    await this.findOne(id);
    return this.prisma.role.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.role.delete({ where: { id } });
    return { deleted: true };
  }

  async assignPermissions(id: string, dto: AssignPermissionDto) {
    await this.findOne(id);
    await this.prisma.rolePermission.deleteMany({ where: { roleId: id } });
    await this.prisma.rolePermission.createMany({
      data: dto.permissionIds.map((permissionId) => ({
        roleId: id,
        permissionId,
      })),
      skipDuplicates: true,
    });
    return this.findOne(id);
  }
}
