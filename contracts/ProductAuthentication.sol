// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ProductAuthentication
 * @dev Smart contract để xác thực sản phẩm chính hãng
 */
contract ProductAuthentication {
    
    struct Product {
        string productId;
        string name;
        string manufacturer;
        string batchNumber;
        uint256 manufactureDate;
        bytes32 productHash;
        address creator;
        uint256 createdAt;
        bool exists;
        uint256 verificationCount;
    }
    
    struct VerificationLog {
        address verifier;
        uint256 timestamp;
        string location;
    }
    
    // Mapping từ productHash => Product
    mapping(bytes32 => Product) public products;
    
    // Mapping từ productHash => array của verification logs
    mapping(bytes32 => VerificationLog[]) public verificationLogs;
    
    // Array chứa tất cả product hashes
    bytes32[] public productHashes;
    
    // Mapping để check role admin
    mapping(address => bool) public admins;
    
    address public owner;
    
    // Events
    event ProductCreated(
        bytes32 indexed productHash,
        string productId,
        string name,
        address creator
    );
    
    event ProductVerified(
        bytes32 indexed productHash,
        address verifier,
        uint256 timestamp
    );
    
    event AdminAdded(address indexed admin);
    event AdminRemoved(address indexed admin);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == owner, "Only admin can call this");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        admins[msg.sender] = true;
    }
    
    /**
     * @dev Thêm admin mới
     */
    function addAdmin(address _admin) external onlyOwner {
        admins[_admin] = true;
        emit AdminAdded(_admin);
    }
    
    /**
     * @dev Xóa admin
     */
    function removeAdmin(address _admin) external onlyOwner {
        admins[_admin] = false;
        emit AdminRemoved(_admin);
    }
    
    /**
     * @dev Tạo sản phẩm mới và lưu lên blockchain
     */
    function createProduct(
        string memory _productId,
        string memory _name,
        string memory _manufacturer,
        string memory _batchNumber,
        uint256 _manufactureDate,
        bytes32 _productHash
    ) external onlyAdmin {
        require(!products[_productHash].exists, "Product already exists");
        
        products[_productHash] = Product({
            productId: _productId,
            name: _name,
            manufacturer: _manufacturer,
            batchNumber: _batchNumber,
            manufactureDate: _manufactureDate,
            productHash: _productHash,
            creator: msg.sender,
            createdAt: block.timestamp,
            exists: true,
            verificationCount: 0
        });
        
        productHashes.push(_productHash);
        
        emit ProductCreated(_productHash, _productId, _name, msg.sender);
    }
    
    /**
     * @dev Verify sản phẩm (public - ai cũng gọi được)
     */
    function verifyProduct(
        bytes32 _productHash,
        string memory _location
    ) external returns (bool) {
        require(products[_productHash].exists, "Product does not exist");
        
        products[_productHash].verificationCount++;
        
        verificationLogs[_productHash].push(VerificationLog({
            verifier: msg.sender,
            timestamp: block.timestamp,
            location: _location
        }));
        
        emit ProductVerified(_productHash, msg.sender, block.timestamp);
        
        return true;
    }
    
    /**
     * @dev Lấy thông tin sản phẩm
     */
    function getProduct(bytes32 _productHash) 
        external 
        view 
        returns (
            string memory productId,
            string memory name,
            string memory manufacturer,
            string memory batchNumber,
            uint256 manufactureDate,
            address creator,
            uint256 createdAt,
            uint256 verificationCount
        ) 
    {
        require(products[_productHash].exists, "Product does not exist");
        
        Product memory product = products[_productHash];
        
        return (
            product.productId,
            product.name,
            product.manufacturer,
            product.batchNumber,
            product.manufactureDate,
            product.creator,
            product.createdAt,
            product.verificationCount
        );
    }
    
    /**
     * @dev Kiểm tra sản phẩm có tồn tại không
     */
    function isProductAuthentic(bytes32 _productHash) 
        external 
        view 
        returns (bool) 
    {
        return products[_productHash].exists;
    }
    
    /**
     * @dev Lấy lịch sử verification
     */
    function getVerificationLogs(bytes32 _productHash) 
        external 
        view 
        returns (VerificationLog[] memory) 
    {
        return verificationLogs[_productHash];
    }
    
    /**
     * @dev Lấy tổng số sản phẩm
     */
    function getTotalProducts() external view returns (uint256) {
        return productHashes.length;
    }
    
    /**
     * @dev Lấy danh sách product hashes với pagination
     */
    function getProductHashes(uint256 _offset, uint256 _limit) 
        external 
        view 
        returns (bytes32[] memory) 
    {
        require(_offset < productHashes.length, "Offset out of bounds");
        
        uint256 end = _offset + _limit;
        if (end > productHashes.length) {
            end = productHashes.length;
        }
        
        bytes32[] memory result = new bytes32[](end - _offset);
        for (uint256 i = _offset; i < end; i++) {
            result[i - _offset] = productHashes[i];
        }
        
        return result;
    }
}