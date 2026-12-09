/**
 * 用户角色枚举
 */
export enum UserRole {
  admin = 'admin',
  lawyer = 'lawyer',
  user = 'user',
}

/**
 * 用户状态枚举
 */
export enum UserStatus {
  active = 'active',
  disabled = 'disabled',
  pending = 'pending',
}

/**
 * 文书类型枚举
 */
export enum DocumentType {
  contract = 'contract',
  complaint = 'complaint',
  defense = 'defense',
  agreement = 'agreement',
  other = 'other',
}

/**
 * 文书生成状态枚举
 */
export enum GenerationStatus {
  pending = 'pending',
  processing = 'processing',
  completed = 'completed',
  failed = 'failed',
}
