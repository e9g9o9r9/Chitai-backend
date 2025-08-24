import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Products } from '../products/entities/product.entity';
import { User } from '../user/entities/user.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>, // исправлено на reviewRepository
    @InjectRepository(Products)
    private productsRepository: Repository<Products>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) { }

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    if (createReviewDto.rating < 1 || createReviewDto.rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const product = await this.productsRepository.findOne({
      where: { id: createReviewDto.productId }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const user = await this.usersRepository.findOne({
      where: { id: createReviewDto.userId }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existingReview = await this.reviewRepository.findOne({
      where: {
        product: { id: createReviewDto.productId },
        user: { id: createReviewDto.userId }
      }
    });

    if (existingReview) {
      throw new BadRequestException('You have already reviewed this product');
    }

    const review = this.reviewRepository.create({
      content: createReviewDto.content,
      rating: createReviewDto.rating,
      product,
      user,
    });

    return this.reviewRepository.save(review);
  }

  async findAllByProduct(
    productId: number,
    approved?: string,
    limit?: number,
    page?: number
  ): Promise<Review[]> {
    const where: any = { product: { id: productId } };

    if (approved !== undefined) {
      where.isApproved = approved === 'true';
    }

    const query = this.reviewRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .where('review.productId = :productId', { productId })
      .orderBy('review.createdAt', 'DESC');

    if (approved !== undefined) {
      query.andWhere('review.isApproved = :isApproved', {
        isApproved: approved === 'true'
      });
    }

    if (limit) {
      query.take(limit);
    }

    if (page && limit) {
      query.skip((page - 1) * limit);
    }

    return query.getMany();
  }

  async findOne(id: number): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user', 'product']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async findUserReviews(
    userId: number,
    approved?: string,
    limit?: number,
    page?: number
  ): Promise<Review[]> {
    const where: any = { user: { id: userId } };

    if (approved !== undefined) {
      where.isApproved = approved === 'true';
    }

    const query = this.reviewRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.product', 'product')
      .where('review.userId = :userId', { userId })
      .orderBy('review.createdAt', 'DESC');

    if (approved !== undefined) {
      query.andWhere('review.isApproved = :isApproved', {
        isApproved: approved === 'true'
      });
    }

    if (limit) {
      query.take(limit);
    }

    if (page && limit) {
      query.skip((page - 1) * limit);
    }

    return query.getMany();
  }

  async findUserReview(userId: number, reviewId: number): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId, user: { id: userId } },
      relations: ['product']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async update(id: number, updateReviewDto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id },
      relations: ['user', 'product']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (updateReviewDto.rating && (updateReviewDto.rating < 1 || updateReviewDto.rating > 5)) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    Object.assign(review, updateReviewDto);
    return this.reviewRepository.save(review);
  }

  async updateUserReview(
    userId: number,
    reviewId: number,
    updateReviewDto: UpdateReviewDto
  ): Promise<Review> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
      relations: ['user', 'product']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.user.id !== userId) {
      throw new ForbiddenException('You can only edit your own reviews');
    }

    if (updateReviewDto.rating && (updateReviewDto.rating < 1 || updateReviewDto.rating > 5)) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    Object.assign(review, updateReviewDto);
    return this.reviewRepository.save(review);
  }

  async remove(id: number): Promise<void> {
    const result = await this.reviewRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Review not found');
    }
  }

  async deleteUserReview(userId: number, reviewId: number): Promise<void> {
    const review = await this.reviewRepository.findOne({
      where: { id: reviewId },
      relations: ['user']
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.user.id !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const result = await this.reviewRepository.delete(reviewId);
    if (result.affected === 0) {
      throw new NotFoundException('Review not found');
    }
  }

  async approveReview(id: number): Promise<Review> {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException('Review not found');
    }

    review.isApproved = true;
    return this.reviewRepository.save(review);
  }

  async getProductRating(productId: number): Promise<{ average: number; count: number }> {
    const result = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'average')
      .addSelect('COUNT(review.id)', 'count')
      .where('review.productId = :productId', { productId })
      .andWhere('review.isApproved = :isApproved', { isApproved: true })
      .getRawOne();

    return {
      average: parseFloat(result.average) || 0,
      count: parseInt(result.count) || 0,
    };
  }

  async getUserReviewStats(userId: number): Promise<{
    total: number;
    approved: number;
    pending: number;
    averageRating: number;
  }> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const stats = await this.reviewRepository
      .createQueryBuilder('review')
      .select('COUNT(review.id)', 'total')
      .addSelect('SUM(CASE WHEN review.isApproved = true THEN 1 ELSE 0 END)', 'approved')
      .addSelect('SUM(CASE WHEN review.isApproved = false THEN 1 ELSE 0 END)', 'pending')
      .addSelect('AVG(review.rating)', 'averageRating')
      .where('review.userId = :userId', { userId })
      .getRawOne();

    return {
      total: parseInt(stats.total) || 0,
      approved: parseInt(stats.approved) || 0,
      pending: parseInt(stats.pending) || 0,
      averageRating: parseFloat(stats.averageRating) || 0,
    };
  }
}