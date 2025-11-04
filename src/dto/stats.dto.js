export class StatsResponse {
  constructor(data) {
    this.totalProducts = data.totalProducts;
    this.totalVerifications = data.totalVerifications;
    this.totalUsers = data.totalUsers;
    this.totalFake = data.totalFake;
    this.authenticityRate = data.authenticityRate;
    this.todayVerifications = data.todayVerifications;
        this.recentVerifications = data.recentVerifications || [];
  }
}