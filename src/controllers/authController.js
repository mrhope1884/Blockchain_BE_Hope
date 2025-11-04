import { registerService, loginService, getMeService } from '../services/authService.js';

export const register = async (req, res) => {
  try {
    const result = await registerService(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginService(email, password);
    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

export const getMe = (req, res) => {
  try {
    const result = getMeService(req.user);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server' });
  }
};

export const logout = (req, res) => {
  res.json({ message: 'Đăng xuất thành công' });
};