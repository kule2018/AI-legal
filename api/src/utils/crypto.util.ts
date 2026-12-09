/**
 * 加密与哈希工具函数
 * 提供密码哈希校验与生成能力
 */
import * as bcrypt from 'bcryptjs';

/**
 * 对明文密码进行 bcrypt 哈希
 * @param password 明文密码
 * @param saltRounds 盐轮数（默认 10）
 * @returns 哈希后的密码字符串
 */
export async function hashPassword(password: string, saltRounds = 10): Promise<string> {
  return bcrypt.hash(password, saltRounds);
}

/**
 * 校验明文密码与哈希密码是否匹配
 * @param password 明文密码
 * @param hashedPassword 哈希后的密码
 * @returns true 表示匹配
 */
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}
