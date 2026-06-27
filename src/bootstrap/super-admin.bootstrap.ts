import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import config from '../config';
import * as argon2 from 'argon2';

const PLATFORM_TYPE_NAME = 'PLATFORM';
const PLATFORM_INSTITUTION_SLUG = 'platform';
const SUPER_ADMIN_ROLE_NAME = 'HEAD_OF_SUPER_ADMIN';
const SUPER_ADMIN_DESIGNATION_NAME = 'Head of Super Admin';

@Injectable()
export class SuperAdminBootstrap implements OnModuleInit {
  private readonly logger = new Logger('SuperAdminBootstrap');

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const { email, password, firstName, lastName } = config.superAdmin;

    if (!email || !password) {
      this.logger.warn(
        'SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD not set in env — skipping super-admin bootstrap',
      );
      return;
    }

    try {
      const existing = await this.prisma.user.findUnique({ where: { email } });
      if (existing) {
        this.logger.log(`Super admin already exists (${email}) — skip`);
        return;
      }

      this.logger.log('Super admin not found — bootstrapping...');

      await this.prisma.$transaction(async (tx) => {
        // 1) Platform institution type (system, hidden)
        const platformType = await tx.institutionType.upsert({
          where: { name: PLATFORM_TYPE_NAME },
          update: {},
          create: {
            name: PLATFORM_TYPE_NAME,
            description: 'System platform (super admin only)',
            icon: '⚙️',
            status: false,
          },
        });

        // 2) Platform institution (system, hidden)
        const platformInst = await tx.institution.upsert({
          where: { slug: PLATFORM_INSTITUTION_SLUG },
          update: {},
          create: {
            name: 'Platform System',
            typeId: platformType.id,
            slug: PLATFORM_INSTITUTION_SLUG,
            email: 'system@platform.local',
            status: false,
          },
        });

        // 3) HEAD_OF_SUPER_ADMIN role (system, scoped to platform institution)
        const role = await tx.role.upsert({
          where: {
            name_institutionId: {
              name: SUPER_ADMIN_ROLE_NAME,
              institutionId: platformInst.id,
            },
          },
          update: {},
          create: {
            name: SUPER_ADMIN_ROLE_NAME,
            description: 'Platform-wide head super administrator',
            isSystem: true,
            institutionId: platformInst.id,
          },
        });

        // 4) "Head of Super Admin" designation
        const designation = await tx.designation.upsert({
          where: {
            name_institutionId: {
              name: SUPER_ADMIN_DESIGNATION_NAME,
              institutionId: platformInst.id,
            },
          },
          update: {},
          create: {
            name: SUPER_ADMIN_DESIGNATION_NAME,
            description: 'Head of platform super administration',
            institutionId: platformInst.id,
          },
        });

        // 5) User + Profile (full transaction)
        const hashedPassword = await argon2.hash(password);
        const user = await tx.user.create({
          data: {
            email,
            password: hashedPassword,
            isActive: true,
            isVerified: true,
            institutionId: platformInst.id,
            roleId: role.id,
            profile: {
              create: {
                firstName,
                lastName,
                designationId: designation.id,
              },
            },
          },
        });

        await tx.userHistory.create({
          data: {
            userId: user.id,
            action: 'CREATED',
            description:
              'Super admin auto-created during application bootstrap',
          },
        });
      });

      this.logger.log(`✅ Super admin bootstrapped: ${email}`);
    } catch (error) {
      this.logger.error(
        'Super admin bootstrap failed (run migrations first?):',
        error instanceof Error ? error.message : String(error),
      );
    }
  }
}
