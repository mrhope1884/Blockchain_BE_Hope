export class LoginResponse {
  constructor(user, token) {
    this.message = 'Đăng nhập thành công';
    this.token = token;
    this.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      walletAddress: user.walletAddress,
    };
  }
}

export class RegisterResponse {
  constructor(user, token) {
    this.message = 'Đăng ký thành công';
    this.token = token;
    this.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      walletAddress: user.walletAddress,
    };
  }
}

export class MeResponse {
  constructor(user) {
    this.id = user.id;
    this.email = user.email;
    this.fullName = user.fullName;
    this.role = user.role;
    this.walletAddress= user.walletAddress;
  }
}