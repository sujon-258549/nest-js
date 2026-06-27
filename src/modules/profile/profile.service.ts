import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { PROFILE_SEARCH_FIELDS } from './profile.constant';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateProfileDto) {
    return this.prisma.profile.create({ data: dto });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...PROFILE_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.profile.findMany({
        where,
        include: { user: true },
        skip,
        take,
        orderBy,
      }),
      this.prisma.profile.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.profile.findUnique({
      where: { id },
      include: {
        designation: true,
        user: { include: { student: true, faculty: true } },
      },
    });
    if (!item) throw new NotFoundException(`Profile ${id} not found`);
    return item;
  }

  async findByUserId(userId: string) {
    const item = await this.prisma.profile.findUnique({
      where: { userId },
      include: {
        designation: true,
        user: { include: { student: true, faculty: true } },
      },
    });
    if (!item)
      throw new NotFoundException(`Profile for user ${userId} not found`);
    return item;
  }

  async update(id: string, dto: UpdateProfileDto) {
    await this.findOne(id);
    return this.prisma.profile.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.profile.delete({ where: { id } });
    return { deleted: true };
  }
}
