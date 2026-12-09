/**
 * 向量嵌入服务
 * 基于 OpenAI 兼容接口将文本转换为高维向量，用于相似案例/法规检索
 */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly client: OpenAI;
  private readonly model: string;
  private readonly dimension: number;

  constructor(private readonly configService: ConfigService) {
    this.client = new OpenAI({
      baseURL: this.configService.get<string>('embedding.baseUrl'),
      apiKey: this.configService.get<string>('embedding.apiKey'),
    });
    this.model = this.configService.get<string>('embedding.model', 'text-embedding-3-small');
    this.dimension = this.configService.get<number>('embedding.dimension', 1536);
  }

  /**
   * 将文本转换为向量嵌入
   * @param text 输入文本
   * @returns 浮点数向量数组
   */
  async embed(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.model,
        input: text,
        dimensions: this.dimension,
      });

      return response.data[0].embedding;
    } catch (error) {
      this.logger.error('向量嵌入生成失败', error);
      // 失败时返回零向量，避免阻塞主流程
      return new Array(this.dimension).fill(0);
    }
  }

  /**
   * 批量生成文本向量
   * @param texts 文本数组
   * @returns 向量数组
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];

    try {
      const response = await this.client.embeddings.create({
        model: this.model,
        input: texts,
        dimensions: this.dimension,
      });

      return response.data.map((item) => item.embedding);
    } catch (error) {
      this.logger.error('批量向量嵌入生成失败', error);
      return texts.map(() => new Array(this.dimension).fill(0));
    }
  }
}
