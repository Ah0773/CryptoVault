import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { useLocation } from 'wouter';
import { Loader2, Upload, ImagePlus, CheckCircle, AlertCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { uploadFileToIPFS, uploadMetadataToIPFS, getIPFSGatewayUrl } from '@/lib/ipfs-service';
import { mintNFT } from '@/lib/contract-service';
import { useWallet } from '@/hooks/use-wallet';
import { NetworkName } from '@/lib/chain-config';
import { queryClient } from '@/lib/queryClient';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { useIsMobile } from '@/hooks/use-mobile';
import { useWebSocketContext } from '@/components/websocket-provider';
import FaucetInfoCard from '@/components/faucet-info-card';

// Define schema for NFT creation form
const formSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters' }).max(50),
  description: z.string().min(10, { message: 'Description must be at least 10 characters' }).max(500),
  collectionId: z.string().min(1, { message: 'Please select a collection' }),
  attributes: z.array(
    z.object({
      trait_type: z.string().min(1, { message: 'Trait name is required' }),
      value: z.string().min(1, { message: 'Trait value is required' }),
    })
  ).optional(),
  network: z.enum(['ethereum', 'polygon', 'bsc']),
  royaltyPercentage: z.number().min(0).max(15).default(0),
  isForSale: z.boolean().default(false),
  price: z.string().optional(),
  currencySymbol: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateNFTPage() {
  const [location, navigate] = useLocation();
  const { address, isConnected } = useWallet();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { sendMessage } = useWebSocketContext();
  
  // Loading state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState<'upload' | 'details' | 'minting' | 'complete'>('upload');
  const [uploadedCid, setUploadedCid] = useState<string | null>(null);
  const [nftMetadataCid, setNftMetadataCid] = useState<string | null>(null);
  const [mintingError, setMintingError] = useState<string | null>(null);
  
  // Fetch available collections
  const { data: collections, isLoading: collectionsLoading } = useQuery({
    queryKey: ['/api/collections'],
    staleTime: 60000, // 1 minute
  });
  
  // Form definition
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      collectionId: '',
      network: 'polygon',
      royaltyPercentage: 0,
      isForSale: false,
      attributes: [],
    },
  });
  
  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: 'Maximum file size is 5MB',
        variant: 'destructive',
      });
      return;
    }
    
    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload JPEG, PNG, GIF, or WebP images only',
        variant: 'destructive',
      });
      return;
    }
    
    setUploadedFile(file);
    
    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => setPreviewUrl(e.target?.result as string);
    reader.readAsDataURL(file);
  };
  
  // Handle file upload to IPFS
  const handleUpload = async () => {
    if (!uploadedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select an image to upload',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setIsUploading(true);
      setUploadProgress(20);
      
      // Upload image to IPFS
      const cid = await uploadFileToIPFS(uploadedFile);
      
      setUploadProgress(100);
      setUploadedCid(cid);
      setCurrentStep('details');
      
      toast({
        title: 'Upload successful',
        description: 'Your image has been uploaded to IPFS',
        variant: 'default',
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: 'Failed to upload image. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  // Create NFT using TanStack Query mutation
  const createNftMutation = useMutation({
    mutationFn: async (values: FormValues & { imageUrl: string, tokenId: string, ownerId: number }) => {
      return await fetch('/api/nft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      }).then(res => {
        if (!res.ok) throw new Error('Failed to create NFT record');
        return res.json();
      });
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['/api/nfts'] });
      
      // Update UI
      setCurrentStep('complete');
      
      // Notify via WebSocket
      sendMessage({
        type: 'nft_minted',
        nftId: data.id,
        nftName: data.name,
        user: address ? `${address.substring(0, 6)}...${address.substring(address.length - 4)}` : 'A user',
        timestamp: new Date().toISOString(),
      });
      
      toast({
        title: 'NFT Created!',
        description: 'Your NFT has been minted and added to your collection',
        variant: 'default',
      });
    },
    onError: (error) => {
      console.error('Error creating NFT record:', error);
      toast({
        title: 'Error saving NFT',
        description: 'Your NFT was minted but we couldn\'t save the record. Please try again.',
        variant: 'destructive',
      });
    },
  });
  
  // Handle form submission to mint NFT
  const onSubmit = async (values: FormValues) => {
    if (!uploadedCid) {
      toast({
        title: 'Missing image',
        description: 'Please upload an image first',
        variant: 'destructive',
      });
      return;
    }
    
    if (!isConnected || !address) {
      toast({
        title: 'Wallet not connected',
        description: 'Please connect your wallet to mint NFTs',
        variant: 'destructive',
      });
      return;
    }
    
    try {
      setCurrentStep('minting');
      setMintingError(null);
      
      // Prepare metadata
      const metadata = {
        name: values.name,
        description: values.description,
        image: uploadedCid,
        attributes: values.attributes || [],
      };
      
      // Step 1: Upload metadata to IPFS
      setUploadProgress(30);
      const metadataCid = await uploadMetadataToIPFS(metadata);
      setNftMetadataCid(metadataCid);
      setUploadProgress(60);
      
      // Step 2: Mint NFT on the blockchain
      // Note: In a production app, we would:
      // 1. Get signer from ethers/web3 provider
      // 2. Call the mintNFT function with the signer
      // For this demo, we'll simulate the minting process
      
      // Simulate blockchain delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      setUploadProgress(90);
      
      // TODO: Actual blockchain minting code would go here
      // const signer = await getSigner();
      // const tx = await mintNFT(address, metadataCid, values.network as NetworkName, signer);
      
      // Step 3: Create NFT record in our database
      const tokenId = `token-${Date.now()}`; // In a real app, this would come from the blockchain
      
      // Get user ID from wallet address
      const userResponse = await fetch(`/api/user/${address}`);
      if (!userResponse.ok) {
        throw new Error('Failed to get user information');
      }
      const userData = await userResponse.json();
      
      // Create NFT record
      createNftMutation.mutate({
        ...values,
        imageUrl: getIPFSGatewayUrl(uploadedCid),
        tokenId,
        ownerId: userData.id,
        collectionId: parseInt(values.collectionId),
        currencySymbol: values.isForSale ? (values.currencySymbol || 'ETH') : null,
        price: values.isForSale ? values.price : null,
      });
      
      setUploadProgress(100);
    } catch (error) {
      console.error('Minting error:', error);
      setMintingError((error as Error).message || 'Failed to mint NFT');
      toast({
        title: 'Minting failed',
        description: 'There was an error minting your NFT. Please try again.',
        variant: 'destructive',
      });
      setCurrentStep('details');
    }
  };

  // Reset the form and start over
  const handleReset = () => {
    setUploadedFile(null);
    setPreviewUrl(null);
    setUploadedCid(null);
    setNftMetadataCid(null);
    setCurrentStep('upload');
    setMintingError(null);
    form.reset();
  };
  
  // Navigate to gallery
  const viewGallery = () => {
    navigate('/nft-gallery');
  };
  
  // Enable price fields when isForSale is checked
  const watchIsForSale = form.watch("isForSale");
  
  // Render the upload step
  if (currentStep === 'upload') {
    return (
      <div className="container max-w-4xl mx-auto py-6 px-4">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">Create New NFT</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Upload Your Creation</CardTitle>
            <CardDescription>Start by uploading the image you want to mint as an NFT</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              {previewUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-border">
                  <AspectRatio ratio={1}>
                    <img 
                      src={previewUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                  </AspectRatio>
                  <button 
                    onClick={() => {
                      setUploadedFile(null);
                      setPreviewUrl(null);
                    }}
                    className="absolute bottom-2 right-2 bg-background/80 p-2 rounded-full"
                  >
                    <AlertCircle className="h-5 w-5 text-destructive" />
                  </button>
                </div>
              ) : (
                <div 
                  className="border-2 border-dashed border-muted-foreground/50 rounded-lg flex flex-col items-center justify-center p-12 text-center cursor-pointer hover:bg-muted/50 transition"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <ImagePlus className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">Click to select an image</p>
                  <p className="text-sm text-muted-foreground mt-1">JPG, PNG, GIF, or WebP up to 5MB</p>
                </div>
              )}
              
              <input 
                type="file" 
                id="file-upload" 
                accept="image/jpeg,image/png,image/gif,image/webp" 
                className="hidden" 
                onChange={handleFileChange}
              />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => navigate('/')}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!uploadedFile || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading ({uploadProgress}%)
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload to IPFS
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }
  
  // Render the details step
  if (currentStep === 'details') {
    return (
      <div className="container max-w-4xl mx-auto py-6 px-4">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">NFT Details</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                {previewUrl && (
                  <div className="rounded-lg overflow-hidden border border-border">
                    <AspectRatio ratio={1}>
                      <img 
                        src={previewUrl} 
                        alt="NFT Preview" 
                        className="w-full h-full object-cover"
                      />
                    </AspectRatio>
                  </div>
                )}
                <div className="mt-4 text-sm text-muted-foreground">
                  <p>Image CID: {uploadedCid ? `${uploadedCid.substring(0, 10)}...` : 'None'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>NFT Information</CardTitle>
                <CardDescription>Provide details about your NFT</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My Awesome NFT" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe your NFT..." 
                              {...field} 
                              rows={4}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="collectionId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Collection</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a collection" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {collectionsLoading ? (
                                <div className="flex items-center justify-center p-4">
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Loading...
                                </div>
                              ) : (
                                collections?.map((collection: any) => (
                                  <SelectItem key={collection.id} value={collection.id.toString()}>
                                    {collection.name}
                                  </SelectItem>
                                ))
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="network"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Blockchain Network</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a network" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="ethereum">Ethereum</SelectItem>
                              <SelectItem value="polygon">Polygon</SelectItem>
                              <SelectItem value="bsc">Binance Smart Chain</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Choose the blockchain where your NFT will be minted
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    {/* Faucet information card */}
                    <div className="mb-4 mt-1">
                      <FaucetInfoCard network={form.watch("network") as NetworkName} />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="royaltyPercentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Royalty Percentage</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              max="15" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormDescription>
                            Percentage of secondary sales you'll receive (0-15%)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="isForSale"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">List for sale</FormLabel>
                            <FormDescription>
                              Make this NFT available for purchase immediately
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    
                    {watchIsForSale && (
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price</FormLabel>
                              <FormControl>
                                <Input placeholder="1.5" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="currencySymbol"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Currency</FormLabel>
                              <Select 
                                onValueChange={field.onChange} 
                                defaultValue="ETH"
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select currency" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="ETH">ETH</SelectItem>
                                  <SelectItem value="MATIC">MATIC</SelectItem>
                                  <SelectItem value="BNB">BNB</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}
                    
                    <div className="flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setCurrentStep('upload')}>
                        Back
                      </Button>
                      <Button type="submit">
                        Mint NFT
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }
  
  // Render the minting step (loading)
  if (currentStep === 'minting') {
    return (
      <div className="container max-w-md mx-auto py-6 px-4">
        <Card className="text-center">
          <CardHeader>
            <CardTitle>Minting Your NFT</CardTitle>
            <CardDescription>Please wait while we mint your NFT</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <div className="relative h-40 w-40">
                {previewUrl && (
                  <img 
                    src={previewUrl} 
                    alt="NFT Preview" 
                    className="w-full h-full object-cover rounded-lg"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="w-full bg-secondary rounded-full h-2.5">
                <div 
                  className="bg-primary h-2.5 rounded-full" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-sm text-muted-foreground">
                {uploadProgress < 50 && "Uploading metadata..."}
                {uploadProgress >= 50 && uploadProgress < 90 && "Minting NFT on blockchain..."}
                {uploadProgress >= 90 && "Finalizing..."}
              </p>
            </div>
            
            {mintingError && (
              <div className="text-destructive border border-destructive rounded-md p-3 text-sm">
                {mintingError}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // Render the complete step
  if (currentStep === 'complete') {
    return (
      <div className="container max-w-md mx-auto py-6 px-4">
        <Card className="text-center">
          <CardHeader>
            <div className="flex justify-center mb-2">
              <CheckCircle className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle>Success!</CardTitle>
            <CardDescription>Your NFT has been minted</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {previewUrl && (
              <div className="flex justify-center">
                <div className="relative h-40 w-40">
                  <img 
                    src={previewUrl} 
                    alt="NFT" 
                    className="w-full h-full object-cover rounded-lg border-4 border-primary"
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">Name:</span> {form.getValues('name')}</p>
              <p><span className="font-semibold">Collection:</span> {
                collections?.find((c: any) => c.id.toString() === form.getValues('collectionId'))?.name || 'Unknown'
              }</p>
              <p><span className="font-semibold">Network:</span> {form.getValues('network')}</p>
              {uploadedCid && (
                <p><span className="font-semibold">Image CID:</span> {uploadedCid.substring(0, 10)}...</p>
              )}
              {nftMetadataCid && (
                <p><span className="font-semibold">Metadata CID:</span> {nftMetadataCid.substring(0, 10)}...</p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={handleReset}>
              Mint Another
            </Button>
            <Button onClick={viewGallery}>
              View in Gallery
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }
  
  // Fallback (shouldn't happen)
  return null;
}