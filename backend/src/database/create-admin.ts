import 'reflect-metadata';
import AppDataSource from './data-source';
import { User, UserRole } from '../users/entities/user.entity';
import { hash } from 'bcryptjs';
import * as readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function createAdmin() {
  try {
    await AppDataSource.initialize();

    const userRepository = AppDataSource.getRepository(User);

    const fullName = await ask('Admin full name: ');
    const email = (await ask('Admin email: ')).trim().toLowerCase();
    const password = await ask('Admin password: ');

    if (!fullName.trim() || !email || password.length < 12) {
      throw new Error(
        'Full name and email are required. Password must contain at least 12 characters.',
      );
    }

    const existingUser = await userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      console.log('This email already exists. No account was created.');
      return;
    }

    const passwordHash = await hash(password, 12);

    const admin = userRepository.create({
      fullName: fullName.trim(),
      email,
      passwordHash,
      role: UserRole.PLATFORM_ADMIN,
      isActive: true,
      organization: null,
    });

    await userRepository.save(admin);

    console.log('Admin account created successfully!');
    console.log('Email:', email);
    console.log('Role:', admin.role);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    rl.close();

    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

createAdmin();