import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsUUID } from 'class-validator';

export class ResourceBulkDeleteDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  @ApiProperty({
    description: 'Danh sách ID tài nguyên cần xóa',
    type: [String],
  })
  resourceIds!: string[];
}
