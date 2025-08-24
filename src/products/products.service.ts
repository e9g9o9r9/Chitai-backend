import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { DeleteResult, Repository } from 'typeorm';
import { Products } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ReviewsService } from '../review/review.service';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Products)
    private productRepository: Repository<Products>,
    private reviewsService: ReviewsService
  ) { }

  create(createProductDto: CreateProductDto): Promise<Products> {
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  findAll(): Promise<Products[]> {
    return this.productRepository.find();
  }

  async findOne(id: number): Promise<Products> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['reviews', 'reviews.user'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const ratingStats = await this.reviewsService.getProductRating(id);
    product.averageRating = parseFloat(ratingStats.average.toFixed(1));
    product.reviewCount = ratingStats.count;

    return product;
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Products> {
    await this.productRepository.update(id, updateProductDto);
    return this.productRepository.findOneOrFail({ where: { id } });
  }

  remove(id: number): Promise<DeleteResult> {
    return this.productRepository.delete(id);
  }
}