import { Module } from '@nestjs/common';
import { ReviewsService } from './review.service';
import { ReviewsController } from './review.controller';
import { Review } from './entities/review.entity';
import { Products } from 'src/products/entities/product.entity';
import { User } from 'src/user/entities/user.entity';
import { UserReviewsController } from './review.controller';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([Review, Products, User]),
  ],
  controllers: [ReviewsController, UserReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewModule { }
