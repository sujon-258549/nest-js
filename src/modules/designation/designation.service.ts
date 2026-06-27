import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { DESIGNATION_SEARCH_FIELDS } from './designation.constant';
import { CreateDesignationDto } from './dto/create-designation.dto';
import { UpdateDesignationDto } from './dto/update-designation.dto';

@Injectable()
export class DesignationService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateDesignationDto) {
    return this.prisma.designation.create({ data: dto });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...DESIGNATION_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.designation.findMany({ where, skip, take, orderBy }),
      this.prisma.designation.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.designation.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Designation ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdateDesignationDto) {
    await this.findOne(id);
    return this.prisma.designation.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.designation.delete({ where: { id } });
    return { deleted: true };
  }
}
