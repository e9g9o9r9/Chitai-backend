import { IsEmail, MinLength } from "class-validator"

export class CreateUserDto {
    name: string

    @IsEmail()
    email: string

    @MinLength(6, { message: "Ваш пароль должен содержать больше 6 символов" })
    password: string
}
