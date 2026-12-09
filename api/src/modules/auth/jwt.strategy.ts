/**
 * JWT 策略
 * 解析请求头中的 Bearer Token，提取用户信息并注入请求对象
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { UserStatus } from '../../common/enums/roles.enum';

/**
 * JWT Payload 结构
 */
export interface JwtPayload {
  sub: string; // 用户ID
  username: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super({
      // 从 Authorization: Bearer <token> 中提取 JWT
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 不忽略 Token 过期
      ignoreExpiration: false,
      // 使用配置的密钥校验签名
      secretOrKey: configService.get<string>('jwt.secret'),
    });
  }

  /**
   * 验证 JWT Payload 并加载完整用户信息
   * @param payload JWT 解码后的负载
   * @returns 当前登录用户对象
   */
  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: Number(payload.sub) },
    });

    if (!user || user.status !== UserStatus.active) {
      throw new UnauthorizedException('用户不存在或已被禁用');
    }

    return user;
  }
}
