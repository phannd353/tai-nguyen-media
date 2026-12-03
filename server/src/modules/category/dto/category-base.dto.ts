import { Exclude, Expose, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, Length } from 'class-validator';

@Exclude()
export class CategoryBaseDto {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  id!: string;

  @Expose()
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  name!: string;

  @Expose()
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  slug!: string;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;
}
