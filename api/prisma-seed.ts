import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { getTypeOrmConfig } from './src/common/database/typeorm.config';
import { ConfigService } from '@nestjs/config';
import { User } from './src/modules/users/entities/user.entity';
import { SystemConfig } from './src/modules/system/entities/system-config.entity';
import { Document } from './src/modules/documents/entities/document.entity';
import { LegalCase } from './src/modules/cases/entities/legal-case.entity';
import { LawRegulation } from './src/modules/laws/entities/law-regulation.entity';
import { DocumentGeneration } from './src/modules/generations/entities/document-generation.entity';
import { UserRole, UserStatus } from './src/common/enums/roles.enum';
import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  const configService = new ConfigService();
  const config = getTypeOrmConfig(configService) as any;
  config.synchronize = true;

  const dataSource = new DataSource({
    ...config,
    entities: [User, SystemConfig, Document, LegalCase, LawRegulation, DocumentGeneration],
  });

  await dataSource.initialize();
  console.log('数据源已连接，开始写入种子数据...');

  const userRepo = dataSource.getRepository(User);
  const configRepo = dataSource.getRepository(SystemConfig);

  const adminExists = await userRepo.findOne({ where: { username: 'admin' } });
  if (!adminExists) {
    const hashed = await bcrypt.hash('admin123', 10);
    await userRepo.save(
      userRepo.create({
        username: 'admin',
        name: '系统管理员',
        email: 'admin@example.com',
        password: hashed,
        role: UserRole.admin,
        status: UserStatus.active,
        permissions: ['admin.*'],
      }),
    );
    console.log('已创建管理员账户: admin / admin123');
  }

  const configItems = [
    { key: 'site_name', value: '法律文书自助生成平台', description: '站点名称' },
    { key: 'enable_ai', value: 'true', description: '是否启用 AI 生成' },
    { key: 'max_document_size', value: '1048576', description: '单篇文档最大字节数' },
  ];
  for (const item of configItems) {
    const exists = await configRepo.findOne({ where: { key: item.key } });
    if (!exists) {
      await configRepo.save(configRepo.create(item));
      console.log(`已写入配置: ${item.key}`);
    }
  }

  console.log('种子数据写入完成。');
  await dataSource.destroy();
}

bootstrap().catch((error) => {
  console.error('种子脚本执行失败:', error);
  process.exit(1);
});
