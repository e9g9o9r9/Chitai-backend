import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, OneToMany } from "typeorm"
import { Review } from "src/review/entities/review.entity"

@Entity()
export class Products {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    name: string

    @Column({nullable: true})
    image?: string

    @Column()
    price: string

    @Column()
    author: string

    @Column()
    description: string

    @CreateDateColumn()
    createdAt: Date

    @UpdateDateColumn()
    updatedAt: Date

    @OneToMany(() => Review, review => review.product)
    reviews: Review[];

    averageRating?: number;

    reviewCount?: number;
}
