export class StatsResponseDTO {
  constructor(data) {
    this.totalProducts = data.totalProducts;
    this.totalVerifications = data.totalVerifications;
    this.totalAuthentic = data.totalAuthentic;
    this.totalFake = data.totalFake;
    this.totalUsers = data.totalUsers;
    this.authenticityRate = data.authenticityRate;
    this.todayVerifications = data.todayVerifications;
    this.recentVerifications = data.recentVerifications || [];
  }
}
