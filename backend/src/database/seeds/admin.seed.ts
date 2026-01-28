import { DataSource } from 'typeorm';
import { User, UserRole, UserStatus } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';

export async function seedAdmin(dataSource: DataSource) {
  const repository = dataSource.getRepository(User);
  
  const adminPhone = '13800000000';
  const existing = await repository.findOne({ where: { phone: adminPhone } });
  
  if (!existing) {
    const passwordHash = await bcrypt.hash('admin123456', 10);
    
    await repository.save(
      repository.create({
        phone: adminPhone,
        email: 'admin@folklore.com',
        passwordHash,
        nickname: '系统管理员',
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        level: 10,
        points: 0,
      }),
    );
    
    console.log('Admin user created: 13800000000 / admin123456');
  } else {
    console.log('Admin user already exists');
  }
}
