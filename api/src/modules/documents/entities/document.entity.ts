import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  RelationId,
  Index,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

/**
 * 文档实体
 */
@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'other',
  })
  type: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'text' })
  rawInput: string;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  status: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Index()
  @Column({ type: 'varchar', length: 200, nullable: true })
  embeddingModel: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  disputeType: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  filePath: string;

  @Column({ type: 'int', default: 0 })
  wordCount: number;

  @ManyToOne(() => User, (user) => user.documents, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @RelationId((doc: Document) => doc.user)
  userId: number;

  @Column({ type: 'simple-json', nullable: true })
  embedding: number[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
