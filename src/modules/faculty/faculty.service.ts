import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateFacultyDto } from './dto/create-faculty.dto';
import { UpdateFacultyDto } from './dto/update-faculty.dto';
import { FACULTY_SEARCH_FIELDS } from './faculty.constant';
import * as argon2 from 'argon2';

@Injectable()
export class FacultyService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates User + Profile + Faculty atomically.
   */
  async create(dto: CreateFacultyDto) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.user.roleId },
    });
    if (!role) throw new NotFoundException(`Role ${dto.user.roleId} not found`);

    return this.prisma.$transaction(async (tx) => {
      const hashedPassword = await argon2.hash(dto.user.password);
      const user = await tx.user.create({
        data: {
          email: dto.user.email,
          password: hashedPassword,
          institutionId: dto.user.institutionId,
          roleId: dto.user.roleId,
          isActive: dto.user.isActive,
          isVerified: dto.user.isVerified,
          profile: { create: dto.profile },
          faculty: {
            create: {
              ...dto.faculty,
              institutionId: dto.user.institutionId,
            },
          },
        },
        include: {
          profile: { include: { designation: true } },
          faculty: true,
          role: true,
        },
      });

      await tx.userHistory.create({
        data: {
          userId: user.id,
          action: 'CREATED',
          description: `Faculty hired (${dto.faculty.facultyId})`,
        },
      });

      return user;
    });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...FACULTY_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.faculty.findMany({
        where,
        include: {
          user: {
            include: { profile: { include: { designation: true } } },
          },
        },
        skip,
        take,
        orderBy,
      }),
      this.prisma.faculty.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.faculty.findUnique({
      where: { id },
      include: {
        user: {
          include: {
            profile: { include: { designation: true } },
            role: true,
          },
        },
        institution: true,
      },
    });
    if (!item) throw new NotFoundException(`Faculty ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdateFacultyDto) {
    await this.findOne(id);
    return this.prisma.faculty.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.faculty.delete({ where: { id } });
    return { deleted: true };
  }
}
