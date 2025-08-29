import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as argon2 from "argon2";
import { JwtService } from '@nestjs/jwt';
import { UserRole } from 'src/enums/user-role.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User) private readonly UserRepository: Repository<User>,
    private readonly jwtService: JwtService
  ) { }

  async create(createUserDto: CreateUserDto) {
    try {
      const existUser = await this.UserRepository.findOne({
        where: {
          email: createUserDto.email,
        }
      });
      if (existUser) throw new BadRequestException('Этот электроный адрес уже существует');

      const role = createUserDto.role || UserRole.CLIENT;

      const user = await this.UserRepository.save({
        name: createUserDto.name,
        email: createUserDto.email,
        password: await argon2.hash(createUserDto.password),
        role: role
      });

      const token = this.jwtService.sign({
        email: createUserDto.email,
        name: createUserDto.name,
        role: role
      });

      return { user, token };
    } catch (error) {
      console.error('Database error:', error);
      throw new BadRequestException('Database operation failed');
    }
  }

  async findOne(email: string) {
    return await this.UserRepository.findOne({ where: { email } });
  }

  async findAdminUsers() {
    return await this.UserRepository.find({
      where: { role: UserRole.ADMIN }
    });
  }

  async updateUserRole(userId: number, newRole: UserRole) {
    const user = await this.UserRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new BadRequestException('Пользователь не найден');
    }

    user.role = newRole;
    return await this.UserRepository.save(user);
  }

  async isAdmin(email: string): Promise<boolean> {
    const user = await this.findOne(email);
    return user?.role === UserRole.ADMIN;
  }
}