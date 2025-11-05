export class ChartDayDTO {
  constructor({ day, date, total, authentic, fake }) {
    this.day = day;               // '01/11'
    this.date = date;             // ISO string
    this.total = total;           // tổng lượt xác thực
    this.authentic = authentic;   // số authentic
    this.fake = fake;             // số fake
  }
}

export class ChartDTO {
  constructor(last7Days) {
    this.last7Days = last7Days.map(d => new ChartDayDTO(d));
  }
}
