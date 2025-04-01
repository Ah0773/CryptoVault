import { useState, useEffect, useRef } from "react";
import { useWallet } from "@/lib/wallet";
import { useToast } from "@/hooks/use-toast";
import { Wallet, Upload, FileImage, PlusCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ethers } from "ethers";

// Simple ABI for a basic ERC721 NFT contract
const ERC721_ABI = [
  "function mint(address to, string memory tokenURI) public returns (uint256)",
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function transferFrom(address from, address to, uint256 tokenId)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
];

export default function CreateNFT() {
  const { toast } = useToast();
  const { 
    walletAddress, 
    status, 
    network, 
    networkDisplayName,
    hasEnsName,
    formatAddressOrEns
  } = useWallet();
  
  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [contractAddress, setContractAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mintingMethod, setMintingMethod] = useState("new"); // "new" or "existing"
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [mintedTokenId, setMintedTokenId] = useState<string | null>(null);
  const [mintedTokenUrl, setMintedTokenUrl] = useState<string | null>(null);
  
  // File input reference
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Clear form data
  const resetForm = () => {
    setName("");
    setDescription("");
    setImageFile(null);
    setImagePreview(null);
    setContractAddress("");
    setError(null);
  };
  
  // Handle file selection for NFT image
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File is too large. Maximum size is 10MB.");
      return;
    }
    
    // Check file type (only images)
    if (!file.type.startsWith("image/")) {
      setError("Only image files are supported.");
      return;
    }
    
    setImageFile(file);
    setError(null);
    
    // Generate preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };
  
  // Handle click on the file upload area
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  // Validate form before submission
  const validateForm = (): boolean => {
    if (!walletAddress || status !== "connected") {
      setError("Please connect your wallet first");
      return false;
    }
    
    if (!name.trim()) {
      setError("Please enter a name for your NFT");
      return false;
    }
    
    if (!imageFile) {
      setError("Please upload an image for your NFT");
      return false;
    }
    
    if (mintingMethod === "existing" && !contractAddress) {
      setError("Please enter an existing contract address");
      return false;
    }
    
    return true;
  };
  
  // Handle the NFT creation process
  const handleCreateNFT = async () => {
    if (!validateForm()) return;
    
    setShowConfirmation(true);
  };
  
  // Mock function for uploading to IPFS (in a real app, this would connect to IPFS)
  const uploadToIPFS = async (file: File, metadata: any): Promise<{ imageUrl: string, metadataUrl: string }> => {
    // This is a placeholder function. In a production app, you would:
    // 1. Upload the image to IPFS
    // 2. Create metadata JSON with the image IPFS URL
    // 3. Upload the metadata JSON to IPFS
    // 4. Return both URLs
    
    // For demo purposes, we'll simulate a successful upload after a delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return fake IPFS URLs
    const hash = Math.random().toString(36).substring(2, 15);
    return {
      imageUrl: `ipfs://Qm${hash}...`,
      metadataUrl: `ipfs://Qm${hash}Meta...`
    };
  };
  
  // Handle the actual minting process after confirmation
  const handleMintNFT = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (!imageFile || !walletAddress) return;
      
      // Step 1: Prepare metadata and upload to IPFS
      const metadata = {
        name,
        description,
        image: '', // Will be populated with IPFS URL
        attributes: []
      };
      
      toast({
        title: "Preparing NFT",
        description: "Uploading image and metadata to IPFS..."
      });
      
      // Upload to IPFS (mock function for now)
      const { imageUrl, metadataUrl } = await uploadToIPFS(imageFile, metadata);
      
      // Update metadata with image URL
      metadata.image = imageUrl;
      
      // Demo response - in reality, this would be the result of the mint transaction
      const fakeTxHash = "0x" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const fakeTokenId = Math.floor(Math.random() * 10000).toString();
      
      // For demo: simulate contract interaction
      toast({
        title: "Minting NFT",
        description: "Please approve the transaction in your wallet..."
      });
      
      // Simulate transaction confirmation
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setMintedTokenId(fakeTokenId);
      setMintedTokenUrl(metadataUrl);
      
      toast({
        title: "Success!",
        description: `Your NFT has been minted with token ID: ${fakeTokenId}`
      });
      
      resetForm();
    } catch (err: any) {
      console.error("Error minting NFT:", err);
      setError(err.message || "Failed to mint NFT. Please try again.");
      
      toast({
        title: "Minting Failed",
        description: err.message || "Failed to mint NFT. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setShowConfirmation(false);
    }
  };
  
  // Not connected state
  if (status !== "connected") {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Create NFT</CardTitle>
            <CardDescription>
              Connect your wallet to create and mint NFTs
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center py-6">
            <div className="text-center">
              <Wallet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-sm text-gray-500 mb-4">
                You need to connect a wallet to mint NFTs
              </p>
              <Button className="bg-primary text-white">
                Connect Wallet
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Create NFT</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Mint Method</CardTitle>
              <CardDescription>
                Choose how you want to mint your NFT
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="new" onValueChange={setMintingMethod}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="new">Create New NFT</TabsTrigger>
                  <TabsTrigger value="existing">Use Existing Contract</TabsTrigger>
                </TabsList>
                <TabsContent value="new" className="pt-4">
                  <p className="text-sm text-gray-500 mb-2">
                    Create a brand new NFT with a automatically generated smart contract.
                  </p>
                </TabsContent>
                <TabsContent value="existing" className="pt-4">
                  <p className="text-sm text-gray-500 mb-2">
                    Mint an NFT to an existing contract that you own or have mint permissions for.
                  </p>
                  
                  <div className="mt-4">
                    <Label htmlFor="contractAddress">Contract Address</Label>
                    <Input
                      id="contractAddress"
                      placeholder="0x..."
                      value={contractAddress}
                      onChange={(e) => setContractAddress(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter the address of your existing ERC-721 compatible NFT contract.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>NFT Details</CardTitle>
              <CardDescription>
                Information about your new NFT
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="My Awesome NFT"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your NFT..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
              
              <div>
                <Label>Network</Label>
                <Select disabled defaultValue={network}>
                  <SelectTrigger>
                    <SelectValue>{networkDisplayName}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={network}>{networkDisplayName}</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-500 mt-1">
                  Switch networks in the wallet connector to mint on a different blockchain.
                </p>
              </div>
              
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                className="w-full bg-primary text-white"
                disabled={isLoading}
                onClick={handleCreateNFT}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Create NFT"
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardHeader>
              <CardTitle>NFT Preview</CardTitle>
              <CardDescription>
                Upload an image for your NFT
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Image Upload Area */}
              <div 
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  imagePreview ? "border-gray-200" : "border-gray-300 hover:border-gray-400"
                }`}
                onClick={handleUploadClick}
              >
                {imagePreview ? (
                  <div className="relative">
                    <img 
                      src={imagePreview} 
                      alt="NFT Preview" 
                      className="max-h-[300px] mx-auto rounded-lg"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute top-2 right-2 bg-white bg-opacity-75"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                    >
                      Change
                    </Button>
                  </div>
                ) : (
                  <div className="py-8">
                    <FileImage className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-sm font-medium mb-1">Upload NFT Image</p>
                    <p className="text-xs text-gray-500 mb-4">
                      PNG, JPG, GIF, WEBP. Max 10MB.
                    </p>
                    <Button variant="outline" size="sm" className="mx-auto">
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </Button>
                  </div>
                )}
                
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
              
              {/* NFT Preview Card */}
              {imagePreview && (
                <div className="mt-6 p-4 border rounded-lg">
                  <div className="text-sm font-medium mb-2">NFT Preview</div>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <div className="font-semibold text-sm">{name || "Untitled NFT"}</div>
                  </div>
                  
                  {description && (
                    <p className="text-xs text-gray-600 mb-2 line-clamp-3">{description}</p>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                    <div>Network: {networkDisplayName}</div>
                    <div>Creator: {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Minting Confirmation Dialog */}
      <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm NFT Creation</AlertDialogTitle>
            <AlertDialogDescription>
              You're about to mint an NFT on the {networkDisplayName} network. This will require a transaction fee.
              <div className="mt-4 p-2 bg-gray-50 rounded-lg">
                <div className="text-sm"><strong>Name:</strong> {name}</div>
                <div className="text-sm"><strong>Network:</strong> {networkDisplayName}</div>
                {mintingMethod === "existing" && (
                  <div className="text-sm"><strong>Contract:</strong> {contractAddress}</div>
                )}
                <div className="text-sm mt-2">
                  <strong>Note:</strong> This action cannot be undone after the transaction is confirmed.
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              disabled={isLoading}
              onClick={(e) => {
                e.preventDefault();
                handleMintNFT();
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm & Mint"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}