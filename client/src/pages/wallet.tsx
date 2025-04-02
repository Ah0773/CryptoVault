import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

import Header from '@/components/layout/header';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Copy, AlertCircle, Loader2, Check, Save, Key, Lock, Unlock } from 'lucide-react';

import { useWallet } from '@/lib/wallet';
import { generateMnemonic, validateMnemonic, generateWalletFromMnemonic, encryptWallet, decryptWallet } from '@/lib/wallet-generator';
import { LegalDisclaimer } from '@/components/legal-disclaimer';

// Define schema for wallet import
const importFormSchema = z.object({
  seedPhrase: z
    .string()
    .min(1, { message: 'Please enter your seed phrase' })
    .refine(
      (value) => {
        const words = value.trim().split(/\s+/g);
        return words.length === 12 || words.length === 24;
      },
      { message: 'Seed phrase must contain 12 or 24 words' }
    )
    .refine(
      (value) => validateMnemonic(value.trim()),
      { message: 'Invalid mnemonic phrase' }
    ),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
    .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' })
    .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  confirmPassword: z.string(),
  agreeToTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the terms' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// Export page component
export default function WalletPage() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const { connect, isConnected, status } = useWallet();

  // State
  const [tabValue, setTabValue] = useState<string>('generate');
  const [mnemonic, setMnemonic] = useState<string>('');
  const [generatedAddress, setGeneratedAddress] = useState<string>('');
  const [hasShownDisclaimer, setHasShownDisclaimer] = useState<boolean>(false);
  const [disclaimerOpen, setDisclaimerOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [hasCopied, setHasCopied] = useState<boolean>(false);
  const [showMnemonic, setShowMnemonic] = useState<boolean>(false);
  
  // Configure the import form
  const importForm = useForm<z.infer<typeof importFormSchema>>({
    resolver: zodResolver(importFormSchema),
    defaultValues: {
      seedPhrase: '',
      password: '',
      confirmPassword: '',
      agreeToTerms: false,
    },
  });

  // Handle generation of a new wallet
  const handleGenerateWallet = async () => {
    if (!hasShownDisclaimer) {
      setDisclaimerOpen(true);
      return;
    }

    try {
      setIsGenerating(true);
      
      // Generate a new mnemonic
      const newMnemonic = generateMnemonic();
      setMnemonic(newMnemonic);
      
      // Generate wallet from mnemonic
      const { address } = await generateWalletFromMnemonic(newMnemonic);
      setGeneratedAddress(address);
      
      toast({
        title: 'Wallet created',
        description: 'Your new wallet has been generated successfully',
        variant: 'default',
      });
    } catch (error) {
      console.error('Error generating wallet:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate wallet. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle copying mnemonic to clipboard
  const handleCopyMnemonic = () => {
    if (mnemonic) {
      navigator.clipboard.writeText(mnemonic);
      setHasCopied(true);
      
      toast({
        title: 'Copied!',
        description: 'Seed phrase copied to clipboard',
        variant: 'default',
      });
      
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  // Handle import form submission
  const onImportSubmit = async (values: z.infer<typeof importFormSchema>) => {
    if (!hasShownDisclaimer) {
      setDisclaimerOpen(true);
      return;
    }
    
    try {
      setIsImporting(true);
      
      // Generate wallet from mnemonic
      const { wallet, address } = await generateWalletFromMnemonic(values.seedPhrase.trim());
      
      // Encrypt wallet with password
      const encryptedWallet = await encryptWallet(wallet, values.password);
      
      // Save to browser storage
      localStorage.setItem(`wallet_${address}`, JSON.stringify({
        address,
        encryptedWallet,
        createdAt: new Date().toISOString(),
        name: `Wallet ${address.substring(0, 6)}`,
      }));
      
      // Connect wallet to app
      await connect(address);
      
      toast({
        title: 'Wallet imported',
        description: 'Your wallet has been imported successfully',
        variant: 'default',
      });
      
      // Navigate to home after successful import
      navigate('/');
    } catch (error) {
      console.error('Error importing wallet:', error);
      toast({
        title: 'Import failed',
        description: 'Failed to import wallet. Please check your seed phrase and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
    }
  };

  // Handle disclaimer acceptance
  const handleDisclaimerAccept = () => {
    setHasShownDisclaimer(true);
    setDisclaimerOpen(false);
    
    // Trigger the appropriate action based on tab
    if (tabValue === 'generate') {
      handleGenerateWallet();
    } else {
      importForm.handleSubmit(onImportSubmit)();
    }
  };

  // If already connected, redirect to home
  useEffect(() => {
    if (isConnected && status === 'connected') {
      navigate('/');
    }
  }, [isConnected, status, navigate]);
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-transparent bg-clip-text">
          Wallet Manager
        </h1>
        
        <Tabs value={tabValue} onValueChange={setTabValue}>
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="generate">Generate New Wallet</TabsTrigger>
            <TabsTrigger value="import">Import Existing Wallet</TabsTrigger>
          </TabsList>
          
          {/* Generate Wallet Tab */}
          <TabsContent value="generate">
            <Card>
              <CardHeader>
                <CardTitle>Generate a New Wallet</CardTitle>
                <CardDescription>
                  Create a new crypto wallet with a secure mnemonic phrase
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {!mnemonic ? (
                  <Alert className="bg-amber-50 text-amber-800 border-amber-200">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Important</AlertTitle>
                    <AlertDescription>
                      When you generate a new wallet, you'll receive a secret recovery phrase (seed phrase).
                      Store it securely as it's the only way to recover your wallet.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Wallet Address</label>
                      <div className="flex items-center space-x-2">
                        <code className="p-2 bg-gray-100 rounded flex-1 overflow-hidden text-ellipsis">
                          {generatedAddress}
                        </code>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => {
                            navigator.clipboard.writeText(generatedAddress);
                            toast({
                              title: 'Copied',
                              description: 'Address copied to clipboard',
                            });
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium">Secret Recovery Phrase</label>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setShowMnemonic(!showMnemonic)}
                        >
                          {showMnemonic ? (
                            <><Lock className="h-3 w-3 mr-1" /> Hide</>
                          ) : (
                            <><Unlock className="h-3 w-3 mr-1" /> Show</>
                          )}
                        </Button>
                      </div>
                      
                      <div className="relative">
                        <div className={`p-4 bg-gray-100 rounded font-mono text-sm break-all ${!showMnemonic ? 'blur-sm hover:blur-[2px]' : ''}`}>
                          {mnemonic}
                        </div>
                        
                        {!showMnemonic && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-sm text-gray-500">Click "Show" to view your seed phrase</span>
                          </div>
                        )}
                      </div>
                      
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleCopyMnemonic}
                        className="mt-2"
                      >
                        {hasCopied ? (
                          <><Check className="h-4 w-4 mr-2" /> Copied!</>
                        ) : (
                          <><Copy className="h-4 w-4 mr-2" /> Copy to Clipboard</>
                        )}
                      </Button>
                    </div>
                    
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Never share your seed phrase!</AlertTitle>
                      <AlertDescription>
                        Anyone with your seed phrase can steal your funds. Never share it with anyone
                        or enter it into untrusted websites.
                      </AlertDescription>
                    </Alert>
                  </>
                )}
              </CardContent>
              
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => navigate('/')}>
                  Cancel
                </Button>
                
                {!mnemonic ? (
                  <Button onClick={handleGenerateWallet} disabled={isGenerating}>
                    {isGenerating ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</>
                    ) : (
                      <>Generate Wallet</>
                    )}
                  </Button>
                ) : (
                  <Button onClick={() => navigate('/')}>
                    I've Backed Up My Phrase
                  </Button>
                )}
              </CardFooter>
            </Card>
          </TabsContent>
          
          {/* Import Wallet Tab */}
          <TabsContent value="import">
            <Card>
              <CardHeader>
                <CardTitle>Import Existing Wallet</CardTitle>
                <CardDescription>
                  Import your wallet using your secret recovery phrase
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Form {...importForm}>
                  <form onSubmit={importForm.handleSubmit(onImportSubmit)} className="space-y-6">
                    <FormField
                      control={importForm.control}
                      name="seedPhrase"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Secret Recovery Phrase</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Enter your 12 or 24 word mnemonic phrase separated by spaces" 
                              {...field} 
                              rows={3}
                            />
                          </FormControl>
                          <FormDescription>
                            Your seed phrase is usually 12 or 24 words separated by spaces
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={importForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Encryption Password</FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Create a strong password" 
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            This password will be used to encrypt your wallet locally
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={importForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm Password</FormLabel>
                          <FormControl>
                            <Input 
                              type="password" 
                              placeholder="Repeat your password" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={importForm.control}
                      name="agreeToTerms"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              I understand the risks and agree to the terms
                            </FormLabel>
                            <FormDescription>
                              By importing a wallet, you accept full responsibility for its security.
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </form>
                </Form>
              </CardContent>
              
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => navigate('/')}>
                  Cancel
                </Button>
                
                <Button 
                  type="submit"
                  onClick={importForm.handleSubmit(onImportSubmit)}
                  disabled={isImporting}
                >
                  {isImporting ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...</>
                  ) : (
                    <><Key className="mr-2 h-4 w-4" /> Import Wallet</>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Legal disclaimer for wallet creation */}
      <LegalDisclaimer
        type="blockchain"
        open={disclaimerOpen}
        onAccept={handleDisclaimerAccept}
        onCancel={() => setDisclaimerOpen(false)}
        requireCheckbox
      />
    </div>
  );
}