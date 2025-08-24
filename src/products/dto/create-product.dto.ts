import { IsString, IsOptional } from "class-validator";

export class CreateProductDto {
    @IsString()
    name: string

    @IsString()
    @IsOptional()
    image: string

    @IsString()
    price: string

    @IsString()
    author: string

    @IsString()
    description: string
}
