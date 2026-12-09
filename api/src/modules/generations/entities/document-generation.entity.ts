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
import { GenerationStatus } from '../../../common/enums/roles.enum';

/**
 * 文书生成任务实体
 */
@Entity('document_generations')
export class DocumentGeneration {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  prompt: string;

  @Column({ type: 'text', nullable: true })
  result: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  templateId: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: GenerationStatus.pending,
  })
  status: GenerationStatus;

  @Column({ type: 'text', nullable: true })
  error: string;

  @Column({ type: 'int', default: 0 })
  progress: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  model: string;

  @Column({ type: 'int', default: 0 })
  tokenUsage: number;

  @ManyToOne(() => User, (user) => user.generations, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @RelationId((gen: DocumentGeneration) => gen.user)
  userId: number;

  @Column({ type: 'int', nullable: true })
  documentId: number;

  @Column({ type: 'int', nullable: true })
  caseId: number;

  @Column({ type: 'text', nullable: true })
  riskReport: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
