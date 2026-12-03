import { Module } from '@nestjs/common';
import { PrismaModule } from '@/infrastructure/database';
import { ResourceController } from './resource.controller';
import { ResourceService } from './resource.service';

@Module({
  imports: [PrismaModule],
  controllers: [ResourceController],
  providers: [ResourceService],
  exports: [],
})
export class ResourceModule {}
