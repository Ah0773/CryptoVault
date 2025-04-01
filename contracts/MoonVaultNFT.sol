// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title MoonVaultNFT
 * @dev ERC721 token with storage based token URI management.
 */
contract MoonVaultNFT is ERC721URIStorage, ERC721Enumerable, Ownable {
    using Counters for Counters.Counter;
    using Strings for uint256;
    
    Counters.Counter private _tokenIdCounter;
    
    // Mapping from token ID to creator address
    mapping(uint256 => address) private _creators;
    
    // Mapping for token royalty percentages (in basis points, e.g. 250 = 2.5%)
    mapping(uint256 => uint256) private _royaltyBps;
    
    // Default royalty percentage in basis points (2.5%)
    uint256 public defaultRoyaltyBps = 250;
    
    // Maximum royalty percentage allowed (10%)
    uint256 public constant MAX_ROYALTY_BPS = 1000;
    
    // Base URI for metadata
    string private _baseTokenURI;
    
    // Collection details
    string public collectionName;
    string public collectionSymbol;
    string public collectionDescription;
    
    // NFT creation fees (can be set to zero)
    uint256 public mintFee = 0;

    // Events
    event NFTMinted(address indexed creator, address indexed to, uint256 indexed tokenId, string tokenURI);
    event CollectionUpdated(string name, string symbol, string description);
    event RoyaltyUpdated(uint256 indexed tokenId, uint256 royaltyBps);
    event DefaultRoyaltyUpdated(uint256 royaltyBps);
    event MintFeeUpdated(uint256 mintFee);
    
    constructor(
        string memory name,
        string memory symbol,
        string memory description,
        string memory baseTokenURI
    ) ERC721(name, symbol) {
        collectionName = name;
        collectionSymbol = symbol;
        collectionDescription = description;
        _baseTokenURI = baseTokenURI;
        
        emit CollectionUpdated(name, symbol, description);
    }
    
    /**
     * @dev Mints a new token.
     * @param to The address that will receive the minted token
     * @param uri The token URI
     * @param royaltyBps Optional royalty percentage in basis points
     */
    function mintNFT(address to, string memory uri, uint256 royaltyBps) public payable returns (uint256) {
        require(msg.value >= mintFee, "Insufficient mint fee");
        require(royaltyBps <= MAX_ROYALTY_BPS, "Royalty too high");
        
        _tokenIdCounter.increment();
        uint256 tokenId = _tokenIdCounter.current();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        // Set creator and royalty
        _creators[tokenId] = msg.sender;
        _royaltyBps[tokenId] = royaltyBps > 0 ? royaltyBps : defaultRoyaltyBps;
        
        emit NFTMinted(msg.sender, to, tokenId, uri);
        emit RoyaltyUpdated(tokenId, _royaltyBps[tokenId]);
        
        return tokenId;
    }
    
    /**
     * @dev Returns royalty info for a token
     * @param tokenId The token ID
     * @param salePrice The sale price of the token
     */
    function royaltyInfo(uint256 tokenId, uint256 salePrice) external view returns (address receiver, uint256 royaltyAmount) {
        require(_exists(tokenId), "Nonexistent token");
        
        address creator = _creators[tokenId];
        uint256 bps = _royaltyBps[tokenId];
        
        return (creator, (salePrice * bps) / 10000);
    }
    
    /**
     * @dev Get the creator of a token
     * @param tokenId The token ID
     */
    function creatorOf(uint256 tokenId) public view returns (address) {
        require(_exists(tokenId), "Nonexistent token");
        return _creators[tokenId];
    }
    
    /**
     * @dev Get royalty percentage for a token
     * @param tokenId The token ID
     */
    function getRoyaltyBps(uint256 tokenId) public view returns (uint256) {
        require(_exists(tokenId), "Nonexistent token");
        return _royaltyBps[tokenId];
    }
    
    /**
     * @dev Set default royalty percentage
     * @param royaltyBps New default royalty percentage in basis points
     */
    function setDefaultRoyaltyBps(uint256 royaltyBps) public onlyOwner {
        require(royaltyBps <= MAX_ROYALTY_BPS, "Royalty too high");
        defaultRoyaltyBps = royaltyBps;
        emit DefaultRoyaltyUpdated(royaltyBps);
    }
    
    /**
     * @dev Set mint fee
     * @param newMintFee New mint fee in wei
     */
    function setMintFee(uint256 newMintFee) public onlyOwner {
        mintFee = newMintFee;
        emit MintFeeUpdated(newMintFee);
    }
    
    /**
     * @dev Update collection details
     */
    function updateCollection(
        string memory name,
        string memory symbol,
        string memory description
    ) public onlyOwner {
        collectionName = name;
        collectionSymbol = symbol;
        collectionDescription = description;
        
        emit CollectionUpdated(name, symbol, description);
    }
    
    /**
     * @dev Withdraw funds from the contract
     */
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Withdrawal failed");
    }
    
    /**
     * @dev Base URI for computing {tokenURI}.
     */
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }
    
    /**
     * @dev Set new base URI
     */
    function setBaseURI(string memory baseTokenURI) public onlyOwner {
        _baseTokenURI = baseTokenURI;
    }
    
    // Required overrides for multiple inheritance
    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize) internal override(ERC721, ERC721Enumerable) {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
    
    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
        
        // Clean up creator and royalty data
        delete _creators[tokenId];
        delete _royaltyBps[tokenId];
    }
    
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721Enumerable, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}