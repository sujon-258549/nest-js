import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BootstrapModule } from './bootstrap/bootstrap.module';
import { AuthModule } from './modules/auth/auth.module';
import { BlogModule } from './modules/blog/blog.module';
import { CategoryModule } from './modules/category/category.module';
import { CommentModule } from './modules/comment/comment.module';
import { DesignationModule } from './modules/designation/designation.module';
import { FacultyModule } from './modules/faculty/faculty.module';
import { InstitutionTypeModule } from './modules/institution-type/institution-type.module';
import { InstitutionModule } from './modules/institution/institution.module';
import { PermissionModule } from './modules/permission/permission.module';
import { ProfileModule } from './modules/profile/profile.module';
import { RoleModule } from './modules/role/role.module';
import { StudentModule } from './modules/student/student.module';
import { UserModule } from './modules/user/user.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    PrismaModule,
    BootstrapModule,
    UserModule,
    AuthModule,
    BlogModule,
    CommentModule,
    CategoryModule,
    InstitutionTypeModule,
    InstitutionModule,
    ProfileModule,
    RoleModule,
    PermissionModule,
    DesignationModule,
    StudentModule,
    FacultyModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
