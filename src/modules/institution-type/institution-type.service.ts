import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInstitutionTypeDto } from './dto/create-institution-type.dto';
import { UpdateInstitutionTypeDto } from './dto/update-institution-type.dto';
import { INSTITUTION_TYPE_SEARCH_FIELDS } from './institution-type.constant';

@Injectable()
export class InstitutionTypeService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateInstitutionTypeDto) {
    return this.prisma.institutionType.create({ data: dto });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...INSTITUTION_TYPE_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.institutionType.findMany({ where, skip, take, orderBy }),
      this.prisma.institutionType.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.institutionType.findUnique({
      where: { id },
    });
    if (!item) throw new NotFoundException(`InstitutionType ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdateInstitutionTypeDto) {
    await this.findOne(id);
    return this.prisma.institutionType.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.institutionType.delete({ where: { id } });
    return { deleted: true };
  }
}
