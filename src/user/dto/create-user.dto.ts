import { IsEmail, MinLength } from "class-validator"
import { IsOptional, IsEnum } from "class-validator"
import { UserRole } from "src/enums/user-role.enum"

export class CreateUserDto {
    name: string

    @IsEmail()
    email: string

    @MinLength(6, { message: "Ваш пароль должен содержать больше 6 символов" })
    password: string

    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;
}
