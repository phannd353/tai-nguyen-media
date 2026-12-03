import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RATE_LIMIT } from '@/config';
import { Permissions, Public } from '@/common/decorators/auth';
import {
  ApiCreatedSerializedResponse,
  ApiOkSerializedOperationResponse,
  ApiOkSerializedPaginatedResponse,
  ApiOkSerializedResponse,
} from '@/common/decorators';
import {
  CategoryCreateDto,
  CategoryQueryDto,
  CategoryResponseDto,
  CategoryUpdateDto,
} from './dto';
import { CategoryService } from './category.service';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  @Public()
  @ApiOkSerializedPaginatedResponse(CategoryResponseDto)
  getCategories(@Query() query: CategoryQueryDto) {
    return this.categoryService.getCategories(query);
  }

  @Get(':id')
  @Public()
  @ApiOkSerializedResponse(CategoryResponseDto)
  getCategory(@Param('id') id: string) {
    return this.categoryService.getCategoryByIdOrSlug(id);
  }

  @Post()
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ eventCategory: ['create'] })
  @ApiCreatedSerializedResponse()
  createCategory(@Body() payload: CategoryCreateDto) {
    return this.categoryService.createCategory(payload);
  }

  @Put(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ eventCategory: ['update'] })
  @ApiOkSerializedOperationResponse()
  updateCategory(@Param('id') id: string, @Body() payload: CategoryUpdateDto) {
    return this.categoryService.updateCategory(id, payload);
  }

  @Delete(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @Permissions({ eventCategory: ['delete'] })
  @ApiOkSerializedOperationResponse()
  deleteCategory(@Param('id') id: string) {
    return this.categoryService.deleteCategory(id);
  }
}
