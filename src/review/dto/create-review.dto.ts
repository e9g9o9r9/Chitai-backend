export class CreateReviewDto {
  readonly content: string;
  readonly rating: number;
  readonly productId: number;
  readonly userId?: number; // если есть система пользователей
}