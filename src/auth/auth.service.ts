import { BadRequestException, Injectable } from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import * as argon2 from "argon2"
import { JwtService } from '@nestjs/jwt';
import { IUser } from 'src/types/types';

@Injectable()
export class AuthService {
  constructor(private userService: UserService, private jwtService: JwtService) { }

  async validateUser(email: string, password: string) {
    const user = await this.userService.findOne(email);
    if (!user) {
      throw new BadRequestException("Email или пароль введены неправильно");
    }
    const isPasswordMatch = await argon2.verify(user.password, password)
    if (user && isPasswordMatch) {
      return user
    }
    throw new BadRequestException("Email или пароль введены неправильно")
  }

  async login(user: IUser) {
    const { id, email, name } = user;
    return {
      id, email, name, token: this.jwtService.sign({ id: user.id, email: user.email, name: user.name }),
    };
  }
}
