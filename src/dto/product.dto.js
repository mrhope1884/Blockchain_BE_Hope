export class ProductResponse {
  constructor(product) {
    this.id = product.id;
    this.name = product.name;
    this.manufacturer = product.manufacturer;
    this.batchNumber = product.batchNumber;
    this.qrCode = product.qrCodeUrl;
    this.verificationCount = product.verificationCount;
  }
}