import { Module } from '@nestjs/common';
import { SuperAdminBootstrap } from './super-admin.bootstrap';

@Module({
  providers: [SuperAdminBootstrap],
})
export class BootstrapModule {}
