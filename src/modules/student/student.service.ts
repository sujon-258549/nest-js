import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStudentDto } from './dto/create-student.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { STUDENT_SEARCH_FIELDS } from './student.constant';
import * as argon2 from 'argon2';

@Injectable()
export class StudentService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates User + Profile + Student atomically.
   */
  async create(dto: CreateStudentDto) {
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
          student: {
            create: {
              ...dto.student,
              institutionId: dto.user.institutionId,
            },
          },
        },
        include: {
          profile: { include: { designation: true } },
          student: true,
          role: true,
        },
      });

      await tx.userHistory.create({
        data: {
          userId: user.id,
          action: 'CREATED',
          description: `Student admitted (${dto.student.admissionNumber})`,
        },
      });

      return user;
    });
  }

  async findAll(query: QueryDto) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...STUDENT_SEARCH_FIELDS],
    });

    const [data, total] = await Promise.all([
      this.prisma.student.findMany({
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
      this.prisma.student.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const item = await this.prisma.student.findUnique({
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
    if (!item) throw new NotFoundException(`Student ${id} not found`);
    return item;
  }

  async update(id: string, dto: UpdateStudentDto) {
    await this.findOne(id);
    return this.prisma.student.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.student.delete({ where: { id } });
    return { deleted: true };
  }
}
