import { Injectable, NotFoundException } from '@nestjs/common';
import { QueryDto } from '../../common/dto/query.dto';
import {
  buildListQuery,
  buildPaginationMeta,
} from '../../common/utils/pagination.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { USER_SEARCH_FIELDS } from './user.constant';
import * as argon2 from 'argon2';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a User AND its Profile atomically.
   * User type is implicit from the role assigned.
   */
  async create(dto: CreateUserDto) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.roleId },
    });
    if (!role) throw new NotFoundException(`Role ${dto.roleId} not found`);

    return this.prisma.$transaction(async (tx) => {
      const hashedPassword = await argon2.hash(dto.password);
      const user = await tx.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          institutionId: dto.institutionId,
          roleId: dto.roleId,
          isActive: dto.isActive,
          isVerified: dto.isVerified,
          profile: { create: dto.profile },
        },
        include: {
          profile: { include: { designation: true } },
          role: true,
        },
      });

      await tx.userHistory.create({
        data: {
          userId: user.id,
          action: 'CREATED',
          description: `User created with role ${role.name}`,
        },
      });

      return user;
    });
  }

  async findAll(query: QueryDto, currentUser?: { role?: string }) {
    const { where, skip, take, orderBy, page, limit } = buildListQuery(query, {
      searchFields: [...USER_SEARCH_FIELDS],
    });

    if (currentUser?.role !== 'HEAD_OF_SUPER_ADMIN') {
      where.role = {
        ...(typeof where.role === 'object' ? where.role : {}),
        name: { not: 'HEAD_OF_SUPER_ADMIN' },
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: { role: true, profile: true },
        omit: { password: true },
        skip,
        take,
        orderBy,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { data, meta: buildPaginationMeta(total, page, limit) };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        profile: { include: { designation: true } },
        student: true,
        faculty: true,
        institution: true,
      },
    });
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);
    return this.prisma.user.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }
}
