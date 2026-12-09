import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserRole, UserStatus } from '../../common/enums/roles.enum';

/**
 * JWT 登录响应结构
 */
export interface LoginResponse {
  access_token: string;
  user: Omit<User, 'password'>;
}

/**
 * 认证服务
 * 处理用户注册、登录与 Token 签发
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 用户注册
   * @param dto 注册信息
   * @returns 创建的用户（不含密码）
   */
  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({
      where: [{ username: dto.username }, ...(dto.email ? [{ email: dto.email }] : [])],
    });
    if (existing) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      username: dto.username,
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: UserRole.user,
      status: UserStatus.active,
    });
    const saved = await this.userRepository.save(user);
    const { password, ...result } = saved;
    return result;
  }

  /**
   * 用户登录
   * @param dto 登录信息
   * @returns JWT Token 与用户信息
   */
  async login(dto: LoginDto): Promise<LoginResponse> {
    const user = await this.userRepository.findOne({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    if (user.status !== UserStatus.active) {
      throw new UnauthorizedException('账户已被禁用');
    }

    const payload = { sub: user.id.toString(), username: user.username, role: user.role };
    const access_token = this.jwtService.sign(payload);

    const { password, ...userWithoutPassword } = user;
    return { access_token, user: userWithoutPassword };
  }

  /**
   * 验证用户凭证（供 Local 策略使用）
   * @param username 用户名
   * @param password 明文密码
   * @returns 用户对象
   */
  async validateUser(username: string, password: string) {
    const user = await this.userRepository.findOne({ where: { username } });
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }
}
