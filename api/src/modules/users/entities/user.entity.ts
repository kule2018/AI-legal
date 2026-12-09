import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { UserRole, UserStatus } from '../../../common/enums/roles.enum';
import { Document } from '../../documents/entities/document.entity';
import { DocumentGeneration } from '../../generations/entities/document-generation.entity';

/**
 * 用户实体
 */
@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 50 })
  username: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100, nullable: true })
  email: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: UserRole.user,
  })
  role: UserRole;

  @Column({
    type: 'varchar',
    length: 20,
    default: UserStatus.active,
  })
  status: UserStatus;

  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({ type: 'simple-array', nullable: true })
  permissions: string[];

  @Column({ type: 'varchar', length: 50, nullable: true })
  lastLoginIp: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => Document, (doc) => doc.user)
  documents: Document[];

  @OneToMany(() => DocumentGeneration, (gen) => gen.user)
  generations: DocumentGeneration[];
}
