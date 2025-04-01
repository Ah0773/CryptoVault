import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { NetworkName } from "@/lib/chain-config";
import { getTestnetFaucetInfo } from "@/lib/eth-utils";
import { ExternalLink } from "lucide-react";

interface FaucetInfoCardProps {
  network: NetworkName;
}

export default function FaucetInfoCard({ network }: FaucetInfoCardProps) {
  const faucetInfo = getTestnetFaucetInfo(network);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Get Test Tokens for {network.charAt(0).toUpperCase() + network.slice(1)} Network</CardTitle>
        <CardDescription>You need test tokens to mint NFTs on testnet</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-sm">{faucetInfo.instructions}</p>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" onClick={() => window.open(faucetInfo.url, '_blank')}>
          <ExternalLink className="mr-2 h-4 w-4" />
          Visit {faucetInfo.name}
        </Button>
      </CardFooter>
    </Card>
  );
}