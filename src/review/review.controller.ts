import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ReviewsService } from '../review/review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Controller('products/:productId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Post()
  create(
    @Param('productId') productId: string,
    @Body() createReviewDto: CreateReviewDto,
  ) {
    return this.reviewsService.create({
      ...createReviewDto,
      productId: +productId,
    });
  }

  @Get()
  findAll(
    @Param('productId') productId: string,
    @Query('approved') approved?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string
  ) {
    return this.reviewsService.findAllByProduct(
      +productId,
      approved,
      limit ? +limit : undefined,
      page ? +page : undefined
    );
  }

  @Get('stats')
  getStats(@Param('productId') productId: string) {
    return this.reviewsService.getProductRating(+productId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewsService.update(+id, updateReviewDto);
  }

  @Patch(':id/approve')
  approve(@Param('id') id: string) {
    return this.reviewsService.approveReview(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.reviewsService.remove(+id);
  }
}

@Controller('users/:userId/reviews')
export class UserReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Get()
  getUserReviews(
    @Param('userId') userId: string,
    @Query('approved') approved?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string
  ) {
    return this.reviewsService.findUserReviews(
      +userId,
      approved,
      limit ? +limit : undefined,
      page ? +page : undefined
    );
  }

  @Get('stats')
  getUserReviewStats(@Param('userId') userId: string) {
    return this.reviewsService.getUserReviewStats(+userId);
  }

  @Get(':reviewId')
  getUserReview(
    @Param('userId') userId: string,
    @Param('reviewId') reviewId: string
  ) {
    return this.reviewsService.findUserReview(+userId, +reviewId);
  }

  @Patch(':reviewId')
  updateUserReview(
    @Param('userId') userId: string,
    @Param('reviewId') reviewId: string,
    @Body() updateReviewDto: UpdateReviewDto
  ) {
    return this.reviewsService.updateUserReview(
      +userId,
      +reviewId,
      updateReviewDto
    );
  }

  @Delete(':reviewId')
  deleteUserReview(
    @Param('userId') userId: string,
    @Param('reviewId') reviewId: string
  ) {
    return this.reviewsService.deleteUserReview(+userId, +reviewId);
  }
}