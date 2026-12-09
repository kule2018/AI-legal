import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UserRole, UserStatus } from '../../common/enums/roles.enum';

/**
 * 用户服务
 * 负责用户创建、查询、更新与删除等业务逻辑
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 创建新用户
   * @param dto 创建用户数据
   * @returns 创建后的用户（不含密码）
   */
  async create(dto: CreateUserDto) {
    const existing = await this.userRepository.findOne({
      where: [{ username: dto.username }, { email: dto.email }],
    });
    if (existing) {
      throw new ConflictException('用户名或邮箱已存在');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = this.userRepository.create({
      ...dto,
      password: hashedPassword,
      role: dto.role ?? UserRole.user,
      status: UserStatus.active,
    });
    const saved = await this.userRepository.save(user);
    return this.excludePassword(saved);
  }

  /**
   * 分页查询用户列表
   * @param query 查询条件（角色、状态、分页）
   * @returns 用户分页列表与总数
   */
  async findAll(query: QueryUserDto) {
    const { role, status, page = 1, limit = 10 } = query;
    const qb = this.userRepository.createQueryBuilder('user');

    if (role) {
      qb.andWhere('user.role = :role', { role });
    }
    if (status) {
      qb.andWhere('user.status = :status', { status });
    }

    qb.orderBy('user.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return {
      items: items.map((u) => this.excludePassword(u)),
      total,
      page,
      limit,
    };
  }

  /**
   * 根据 ID 查询单个用户
   * @param id 用户 ID
   * @returns 用户对象
   */
  async findOne(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`用户不存在: ${id}`);
    }
    return user;
  }

  /**
   * 根据用户名查询用户（用于登录）
   * @param username 用户名
   * @returns 包含密码的完整用户对象
   */
  async findByUsername(username: string) {
    return this.userRepository.findOne({ where: { username } });
  }

  /**
   * 更新用户信息
   * @param id 用户 ID
   * @param dto 更新数据
   * @returns 更新后的用户（不含密码）
   */
  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findOne(id);
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    Object.assign(user, dto);
    const saved = await this.userRepository.save(user);
    return this.excludePassword(saved);
  }

  /**
   * 删除用户
   * @param id 用户 ID
   */
  async remove(id: number) {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
    return { success: true };
  }

  /**
   * 移除密码字段，避免敏感信息泄露
   */
  private excludePassword(user: User) {
    const { password, ...rest } = user;
    return rest;
  }
}
