import { Module } from '@nestjs/common';
import { InstitutionTypeService } from './institution-type.service';
import { InstitutionTypeController } from './institution-type.controller';

@Module({
  providers: [InstitutionTypeService],
  controllers: [InstitutionTypeController],
})
export class InstitutionTypeModule {}
