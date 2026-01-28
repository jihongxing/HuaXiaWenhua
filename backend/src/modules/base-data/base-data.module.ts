import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BaseDataController } from './base-data.controller';
import { BaseDataService } from './base-data.service';
import { IpLocationService } from './ip-location.service';
import { SolarTerm } from '../../database/entities/solar-term.entity';
import { Region } from '../../database/entities/region.entity';
import { Category } from '../../database/entities/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SolarTerm, Region, Category])],
  controllers: [BaseDataController],
  providers: [BaseDataService, IpLocationService],
  exports: [BaseDataService, IpLocationService],
})
export class BaseDataModule {}
