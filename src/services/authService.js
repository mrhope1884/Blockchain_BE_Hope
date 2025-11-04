import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { LoginResponse, RegisterResponse, MeResponse } from '../dto/auth.dto.js';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export const registerService = async (data) => {
  const { email, password, fullName, role, walletAddress } = data;

  // Validate
  if (!email || !password || !fullName) throw new Error('Vui lòng điền đầy đủ');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Email không hợp lệ');
  if (password.length < 6) throw new Error('Mật khẩu phải ≥ 6 ký tự');

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error('Email đã tồn tại');

  let userRole = role || 'USER';
  if (userRole === 'ADMIN') throw new Error('Không thể tự đăng ký Admin');

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, password: hashedPassword, fullName, role: userRole, walletAddress }
  });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  return new RegisterResponse(user, token);
};

export const loginService = async (email, password) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Email hoặc mật khẩu sai');

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) throw new Error('Email hoặc mật khẩu sai');

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  return new LoginResponse(user, token);
};

export const getMeService = (user) => {
  return new MeResponse(user);
};