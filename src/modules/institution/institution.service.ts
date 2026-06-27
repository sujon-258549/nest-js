import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { UpdateInstitutionDto } from './dto/update-institution.dto';
import { INSTITUTION_SEARCH_FIELDS } from './institution.constant';

@Injectable()
export class InstitutionService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateInstitutionDto) {
    return this.prisma.institution.create({ data: dto });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...INSTITUTION_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.institution.findMany({
        where,
        include: { type: true },
        skip,
        take,
        orderBy,
      }),
      this.prisma.institution.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.institution.findUnique({
      where: { id },
      include: { type: true },
    });
    if (!item) throw new NotFoundException(`Institution ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdateInstitutionDto) {
    await this.findOne(id);
    return this.prisma.institution.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.institution.delete({ where: { id } });
    return { deleted: true };
  }
}
