import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as argon2 from "argon2";
import { JwtService } from '@nestjs/jwt';
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly UserRepository: Repository<User>, private readonly jwtService: JwtService
  ) { }

  async create(createUserDto: CreateUserDto) {
    try {
      const existUser = await this.UserRepository.findOne({
        where: {
          email: createUserDto.email,
        }
      });
      if (existUser) throw new BadRequestException('Этот электроный адрес уже существует');

      const user = await this.UserRepository.save({
        name: createUserDto.name,
        email: createUserDto.email,
        password: await argon2.hash(createUserDto.password)
      });

      const token = this.jwtService.sign({ email: createUserDto.email, name: createUserDto.name })
      return { user, token };
    } catch (error) {
      console.error('Database error:', error);
      throw new BadRequestException('Database operation failed');
    }
  }

  async findOne(email: string) {
    return await this.UserRepository.findOne({ where: { email } })
  }
}
