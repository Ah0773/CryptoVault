import React, { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, File, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const LegalPage: React.FC = () => {
  const [, params] = useRoute("/legal/:document");
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>(params?.document || "terms-of-service");

  const documents = [
    {
      id: "terms-of-service",
      name: "Terms of Service",
      path: "/api/legal/terms-of-service",
    },
    {
      id: "privacy-policy",
      name: "Privacy Policy",
      path: "/api/legal/privacy-policy",
    },
    {
      id: "blockchain-disclaimer",
      name: "Blockchain Disclaimer",
      path: "/api/legal/blockchain-disclaimer",
    },
    {
      id: "regulatory-compliance",
      name: "Regulatory Compliance",
      path: "/api/legal/regulatory-compliance",
    },
    {
      id: "compliance-summary",
      name: "Compliance Summary",
      path: "/api/legal/compliance-summary",
    },
  ];

  useEffect(() => {
    if (params?.document) {
      setActiveTab(params.document);
    }
  }, [params]);

  useEffect(() => {
    const fetchDocument = async () => {
      setLoading(true);
      setError(null);

      try {
        const doc = documents.find((d) => d.id === activeTab);
        if (!doc) {
          throw new Error("Document not found");
        }

        const response = await fetch(doc.path);
        if (!response.ok) {
          throw new Error("Failed to load document");
        }

        const text = await response.text();
        setContent(text);
      } catch (err) {
        console.error("Error loading document:", err);
        setError("Failed to load the requested document. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [activeTab]);

  // Convert markdown to HTML (very basic implementation)
  const renderMarkdown = (markdown: string) => {
    // This is a simplified renderer - in a real app, use a proper markdown parser like marked or markdown-it
    let html = markdown
      // Headers
      .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mt-8 mb-4">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-semibold mt-6 mb-3">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-xl font-semibold mt-5 mb-2">$1</h3>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold">$1</strong>')
      // Emphasis
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      // Lists
      .replace(/^- (.*$)/gm, '<li class="ml-6 list-disc my-1">$1</li>')
      .replace(/<\/li>\n<li/g, '</li><li')
      .replace(/(<li.*<\/li>)/gs, '<ul class="my-4">$1</ul>')
      // Links
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-primary underline hover:text-primary/80">$1</a>')
      // Paragraphs
      .replace(/^\s*$/gm, '</p><p class="my-4">')
      // Tables (simplified)
      .replace(/\|(.+)\|/g, '<tr><td>$1</td></tr>')
      .replace(/<tr><td>(.+)<\/td><\/tr>/g, '<tr><td>' + '$1'.split('|').join('</td><td>') + '</td></tr>')
      .replace(/(<tr>.+?<\/tr>)/gs, '<table class="border-collapse border border-gray-300 my-4">$1</table>');

    // Wrap in a paragraph
    html = '<p class="my-4">' + html + '</p>';
    
    // Clean up any duplicate paragraph tags
    html = html.replace(/<\/p><p class="my-4"><\/p><p class="my-4">/g, '</p><p class="my-4">');
    html = html.replace(/<p class="my-4"><\/p>/g, '');

    return html;
  };

  // Update document title
  useEffect(() => {
    document.title = "Legal Documents | MoonVault";
  }, []);

  return (
    <div className="container max-w-4xl py-8">

      <div className="mb-8">
        <div className="flex items-center mb-6">
          <Button variant="ghost" className="mr-2" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold">Legal Documents</h1>
        </div>

        <Alert className="mb-6 bg-muted">
          <File className="h-4 w-4" />
          <AlertTitle>Important Legal Information</AlertTitle>
          <AlertDescription>
            These documents govern your use of MoonVault. Please read them carefully. By using our
            services, you agree to be bound by these terms.
          </AlertDescription>
        </Alert>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 mb-8">
            {documents.map((doc) => (
              <TabsTrigger key={doc.id} value={doc.id}>
                {doc.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {documents.map((doc) => (
            <TabsContent key={doc.id} value={doc.id} className="border rounded-lg p-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                  <p className="mt-4">Loading document...</p>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Error Loading Document</h3>
                  <p>{error}</p>
                </div>
              ) : (
                <div
                  className="legal-content prose dark:prose-invert max-w-full"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
                />
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <div className="border-t pt-6 text-center text-sm text-muted-foreground">
        <p>Last updated: April 2, 2024</p>
        <p className="mt-2">
          If you have any questions about these documents, please{" "}
          <a href="mailto:legal@moonvault.com" className="text-primary underline">
            contact us
          </a>
          .
        </p>
      </div>
    </div>
  );
};

export default LegalPage;