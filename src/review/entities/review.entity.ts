// entities/review.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Products } from '../../products/entities/product.entity';
import { User } from '../../user/entities/user.entity'; // если есть система пользователей

@Entity()
export class Review {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'text' })
    content: string;

    @Column({ type: 'int' })
    rating: number; // оценка от 1 до 5

    @ManyToOne(() => Products, product => product.reviews)
    product: Products;

    @ManyToOne(() => User, user => user.reviews) // если есть пользователи
    user: User;

    @CreateDateColumn()
    createdAt: Date;

    @Column({ default: false })
    isApproved: boolean; // модерация отзывов
}