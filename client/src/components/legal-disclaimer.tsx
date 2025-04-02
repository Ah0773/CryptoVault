import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from "lucide-react";

export type DisclaimerType = "blockchain" | "terms" | "privacy" | "transaction";

interface LegalDisclaimerProps {
  type: DisclaimerType;
  open: boolean;
  onAccept: () => void;
  onCancel: () => void;
  requireCheckbox?: boolean;
  transactionDetails?: {
    type: "mint" | "purchase" | "transfer";
    assetName?: string;
    value?: string;
  };
}

export function LegalDisclaimer({
  type,
  open,
  onAccept,
  onCancel,
  requireCheckbox = true,
  transactionDetails,
}: LegalDisclaimerProps) {
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    if (!requireCheckbox || accepted) {
      onAccept();
      setAccepted(false);
    }
  };

  const getContent = () => {
    switch (type) {
      case "blockchain":
        return {
          title: "Blockchain Disclaimer",
          description:
            "Important information about the risks associated with blockchain technology and digital assets.",
          content: (
            <div className="max-h-[60vh] overflow-y-auto text-sm space-y-4 pr-2">
              <p>
                <strong>Cryptocurrency Risk Disclosure:</strong> Trading and investing in
                cryptocurrencies and NFTs involves substantial risk of loss and is not
                suitable for every investor. The valuation of cryptocurrencies and
                related products may fluctuate and, as a result, clients may lose more
                than their original investment.
              </p>
              <p>
                <strong>No Guarantees:</strong> There is no guarantee that any NFT will
                maintain its value or that there will be a market for reselling it. The
                value of an NFT may decline or become zero.
              </p>
              <p>
                <strong>Blockchain Permanence:</strong> Transactions on the blockchain
                are generally irreversible. Once a transaction is confirmed on the
                blockchain, it cannot be cancelled or reversed without the consent of
                the recipient.
              </p>
              <p>
                <strong>Gas Fees:</strong> Blockchain transactions require payment of
                transaction fees (gas fees) that can vary significantly based on
                network congestion. During periods of high congestion, transaction fees
                may increase substantially, and transactions may be delayed.
              </p>
              <p>
                <strong>Smart Contract Risk:</strong> Smart contracts may contain bugs,
                vulnerabilities, or other issues that could result in the loss of funds
                or NFTs. MoonVault does not guarantee that the smart contracts are
                free from defects.
              </p>
              <p>
                <strong>Wallet Security:</strong> The security of your digital assets
                depends on maintaining the confidentiality of your private keys and
                seed phrases. Loss of private keys may result in permanent loss of
                access to your digital assets.
              </p>
              <p>
                <strong>Regulatory Uncertainty:</strong> The regulatory landscape for
                blockchain technology, cryptocurrencies, and NFTs is evolving and
                varies across jurisdictions. Future regulatory changes may adversely
                affect the value, functionality, or legality of digital assets.
              </p>
              <p>
                <strong>Not Financial Advice:</strong> Nothing contained on the
                MoonVault platform constitutes investment advice, financial advice,
                trading advice, or any other advice.
              </p>
              <p>
                <strong>IP Rights:</strong> Purchasing an NFT typically grants limited
                rights to the associated digital content but may not transfer
                copyright or other intellectual property rights.
              </p>
              <p>
                For a complete set of disclosures and risks, please review our{" "}
                <a
                  href="/legal/blockchain-disclaimer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  full Blockchain Disclaimer
                </a>
                .
              </p>
            </div>
          ),
        };
      case "terms":
        return {
          title: "Terms of Service",
          description: "Please review our Terms of Service before continuing.",
          content: (
            <div className="max-h-[60vh] overflow-y-auto text-sm space-y-4 pr-2">
              <p>
                By accessing or using MoonVault's services, website, applications, or
                any other content or functionality offered by MoonVault (collectively,
                the "Services"), you agree to be bound by these Terms. If you do not
                agree to these Terms, you may not access or use the Services.
              </p>
              <p>
                <strong>Eligibility:</strong> To use the Services, you must be at least
                18 years old and capable of forming a binding contract.
              </p>
              <p>
                <strong>Account Security:</strong> You are responsible for safeguarding
                your account credentials and for any activities or actions under your
                account. You agree to notify us immediately of any unauthorized use of
                your account.
              </p>
              <p>
                <strong>Prohibited Activities:</strong> You agree not to engage in any
                prohibited activities, including but not limited to: violating any
                applicable law, using the Services to engage in fraudulent activity,
                interfering with or disrupting the Services, and infringing upon
                intellectual property rights.
              </p>
              <p>
                <strong>Digital Assets:</strong> MoonVault is a platform that allows
                users to create, sell, buy, and display NFTs. We do not own or control
                the NFTs that users create, sell, buy, or display through our Services.
              </p>
              <p>
                <strong>Fees and Payments:</strong> MoonVault may charge fees for
                certain aspects of the Services. All fees are in addition to any
                blockchain transaction fees (gas fees) that may apply.
              </p>
              <p>
                <strong>Disclaimers:</strong> The Services are provided on an "as is"
                and "as available" basis, without warranties of any kind, either
                express or implied.
              </p>
              <p>
                <strong>Limitation of Liability:</strong> To the maximum extent
                permitted by law, MoonVault shall not be liable for any indirect,
                incidental, special, consequential, or punitive damages.
              </p>
              <p>
                For the complete Terms of Service, please visit{" "}
                <a
                  href="/legal/terms-of-service"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  our full Terms of Service
                </a>
                .
              </p>
            </div>
          ),
        };
      case "privacy":
        return {
          title: "Privacy Policy",
          description: "Please review our Privacy Policy before continuing.",
          content: (
            <div className="max-h-[60vh] overflow-y-auto text-sm space-y-4 pr-2">
              <p>
                This Privacy Policy describes how MoonVault collects, uses, stores,
                shares, and protects your information when you use our website,
                applications, products, and services.
              </p>
              <p>
                <strong>Information We Collect:</strong> We collect information you
                provide, information collected automatically, and information from
                blockchain networks.
              </p>
              <p>
                <strong>How We Use Information:</strong> We use your information to
                provide and improve our Services, process transactions, communicate
                with you, personalize your experience, and comply with legal
                obligations.
              </p>
              <p>
                <strong>Sharing Information:</strong> We may share your information
                with service providers, business partners, in response to legal
                requirements, and with your consent.
              </p>
              <p>
                <strong>Blockchain Privacy:</strong> Blockchain networks are inherently
                public. When you conduct transactions on these networks through our
                Services, information such as your wallet address, transaction details,
                and interactions with smart contracts becomes publicly accessible.
              </p>
              <p>
                <strong>Your Rights:</strong> Depending on your location, you may have
                certain rights regarding your personal information, including access,
                deletion, objection, and data portability.
              </p>
              <p>
                <strong>Data Security:</strong> We implement reasonable security
                measures to protect your personal information from unauthorized access,
                alteration, disclosure, or destruction.
              </p>
              <p>
                <strong>Children's Privacy:</strong> Our Services are not directed to
                children under the age of 18. We do not knowingly collect personal
                information from children.
              </p>
              <p>
                For the complete Privacy Policy, please visit{" "}
                <a
                  href="/legal/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  our full Privacy Policy
                </a>
                .
              </p>
            </div>
          ),
        };
      case "transaction":
        return {
          title: `${transactionDetails?.type === "mint" ? "Minting" : transactionDetails?.type === "purchase" ? "Purchase" : "Transfer"} Confirmation`,
          description: `Please review and confirm the following ${
            transactionDetails?.type || "transaction"
          }.`,
          content: (
            <div className="max-h-[60vh] overflow-y-auto text-sm space-y-4 pr-2">
              <div className="p-4 border rounded-md bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800 mb-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-amber-800 dark:text-amber-300">
                      Important Notice
                    </h4>
                    <p className="text-amber-700 dark:text-amber-400 text-sm mt-1">
                      Blockchain transactions are irreversible. Please review all
                      details carefully before proceeding.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-2 border-b pb-4 mb-4">
                <div className="text-muted-foreground">Transaction Type:</div>
                <div className="font-medium capitalize">
                  {transactionDetails?.type || "Transaction"}
                </div>

                {transactionDetails?.assetName && (
                  <>
                    <div className="text-muted-foreground">Asset:</div>
                    <div className="font-medium">{transactionDetails.assetName}</div>
                  </>
                )}

                {transactionDetails?.value && (
                  <>
                    <div className="text-muted-foreground">Value:</div>
                    <div className="font-medium">{transactionDetails.value}</div>
                  </>
                )}
              </div>

              <p>
                <strong>Transaction Finality:</strong> Once confirmed on the
                blockchain, this transaction cannot be reversed or cancelled.
              </p>
              <p>
                <strong>Network Fees:</strong> You will be responsible for paying gas
                fees required to process this transaction on the blockchain. These fees
                go to the network miners/validators, not to MoonVault.
              </p>
              <p>
                <strong>Transaction Timing:</strong> The time required to complete this
                transaction depends on network congestion and the gas fee you choose to
                pay.
              </p>
              <p>
                <strong>Tax Implications:</strong> This transaction may have tax
                implications. You are responsible for determining and paying any
                applicable taxes.
              </p>
              <p>
                By proceeding with this transaction, you acknowledge that you have read
                and agree to our{" "}
                <a
                  href="/legal/terms-of-service"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="/legal/blockchain-disclaimer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Blockchain Disclaimer
                </a>
                .
              </p>
            </div>
          ),
        };
      default:
        return {
          title: "Legal Disclaimer",
          description: "Please review this important information.",
          content: <p>Please review our legal documentation before continuing.</p>,
        };
    }
  };

  const { title, description, content } = getContent();

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex-grow overflow-hidden">{content}</div>

        {requireCheckbox && (
          <div className="flex items-center space-x-2 mt-4 py-2 border-t">
            <Checkbox
              id="accept-terms"
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked as boolean)}
            />
            <Label
              htmlFor="accept-terms"
              className="text-sm text-muted-foreground cursor-pointer"
            >
              I have read and agree to the terms and conditions outlined above.
            </Label>
          </div>
        )}

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleAccept}
            disabled={requireCheckbox && !accepted}
            className={
              type === "transaction"
                ? "bg-amber-600 hover:bg-amber-700"
                : undefined
            }
          >
            {type === "transaction"
              ? `Confirm ${transactionDetails?.type || "Transaction"}`
              : "Accept"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default LegalDisclaimer;