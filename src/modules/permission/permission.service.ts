import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { PERMISSION_SEARCH_FIELDS } from './permission.constant';

@Injectable()
export class PermissionService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreatePermissionDto) {
    return this.prisma.permission.create({ data: dto });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...PERMISSION_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.permission.findMany({ where, skip, take, orderBy }),
      this.prisma.permission.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.permission.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Permission ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdatePermissionDto) {
    await this.findOne(id);
    return this.prisma.permission.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.permission.delete({ where: { id } });
    return { deleted: true };
  }
}
