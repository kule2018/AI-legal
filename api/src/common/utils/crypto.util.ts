import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
import { ConfigService } from '@nestjs/config';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

/**
 * AI 模型 API Key 加解密工具
 * 采用 AES-256-GCM，密钥派生自配置的 JWT_SECRET（至少 32 字节）。
 */
export class CryptoUtil {
  private static getKey(configService: ConfigService): Buffer {
    const secret = configService.get<string>('JWT_SECRET') || 'default-dev-secret-please-change';
    return Buffer.from(secret.padEnd(32, '0').slice(0, 32));
  }

  /** 加密明文，返回 base64(iv | authTag | ciphertext) */
  static encrypt(configService: ConfigService, plain: string): string {
    if (!plain) return '';
    const key = this.getKey(configService);
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, key, iv);
    const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  }

  /** 解密 base64 密文，返回明文 */
  static decrypt(configService: ConfigService, payload: string): string {
    if (!payload) return '';
    const key = this.getKey(configService);
    const buf = Buffer.from(payload, 'base64');
    const iv = buf.subarray(0, IV_LENGTH);
    const authTag = buf.subarray(IV_LENGTH, IV_LENGTH + 16);
    const encrypted = buf.subarray(IV_LENGTH + 16);
    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
  }

  /** 脱敏：仅保留首尾各 4 位，中间以 * 替代 */
  static mask(secret: string): string {
    if (!secret) return '';
    if (secret.length <= 8) return '****';
    return secret.slice(0, 4) + '*'.repeat(secret.length - 8) + secret.slice(-4);
  }
}
