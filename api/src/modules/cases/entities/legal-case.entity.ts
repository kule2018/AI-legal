import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
/**
 * 法律案例实体
 */
@Entity('legal_cases')
export class LegalCase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100 })
  caseNumber: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  court: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  disputeType: string;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @Column({ type: 'text', nullable: true })
  judgment: string;

  @Column({ type: 'simple-array', nullable: true })
  citedLaws: string[];

  @Column({ type: 'date', nullable: true })
  judgmentDate: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  source: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  embeddingModel: string;

  @Column({ type: 'simple-json', nullable: true })
  embedding: number[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
