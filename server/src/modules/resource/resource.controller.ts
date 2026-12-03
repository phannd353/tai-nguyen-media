import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RedisService, type RedisServiceType, Serialize } from '@/common';
import { RATE_LIMIT } from '@/config';
import { Public, Permissions, CurrentUser } from '@/common/decorators/auth';
import {
  ApiCreatedSerializedResponse,
  ApiOkSerializedOperationResponse,
  ApiOkSerializedPaginatedResponse,
  ApiOkSerializedResponse,
} from '@/common/decorators';
import {
  ResourceBaseCreateDto,
  ResourceBaseUpdateDto,
  ResourceBriefResponseDto,
  ResourceDetailResponseDto,
  ResourceQueryDto,
} from './dto';
import { ResourceService } from './resource.service';

@Controller('resources')
export class ResourceController {
  private readonly routePath = '/api/v1/resources*';

  constructor(
    private readonly resourceService: ResourceService,
    @Inject(RedisService) private readonly redis: RedisServiceType,
  ) {}

  @Get()
  @Public()
  @Serialize(ResourceBriefResponseDto)
  @ApiOkSerializedPaginatedResponse(ResourceBriefResponseDto)
  getResources(@Query() query: ResourceQueryDto) {
    return this.resourceService.getResources(query);
  }

  @Get(':id')
  @Public()
  @Serialize(ResourceDetailResponseDto)
  @ApiOkSerializedResponse(ResourceDetailResponseDto)
  getResourceById(@Param('id') id: string) {
    return this.resourceService.findResourceByIdOrSlug(id);
  }

  @Post()
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ resource: ['create'] })
  @ApiCreatedSerializedResponse()
  async createResource(
    @Body() payload: ResourceBaseCreateDto,
    @CurrentUser('id') creatorId: string,
  ) {
    await this.redis.mdel(this.routePath);
    return this.resourceService.createResource(creatorId, payload);
  }

  @Put(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ resource: ['update'] })
  @ApiOkSerializedOperationResponse()
  async updateResource(
    @Param('id') id: string,
    @Body() payload: ResourceBaseUpdateDto,
  ) {
    await this.redis.mdel(this.routePath);
    return this.resourceService.updateResource(id, payload);
  }

  @Delete(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ resource: ['delete'] })
  @ApiOkSerializedOperationResponse()
  async deleteResource(
    @Param('id') id: string,
    @CurrentUser('id') creatorId: string,
  ) {
    await this.redis.mdel(this.routePath);
    return this.resourceService.deleteResource(id, creatorId);
  }
}
