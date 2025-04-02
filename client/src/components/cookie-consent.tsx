import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetFooter, 
  SheetHeader, 
  SheetTitle 
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface CookieSettings {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<CookieSettings>({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    // Check if user has already consented
    const hasConsented = localStorage.getItem('cookie-consent');
    if (!hasConsented) {
      // Show banner after a small delay to not overwhelm users immediately
      const timer = setTimeout(() => {
        setOpen(true);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    const allSettings = {
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setSettings(allSettings);
    saveSettings(allSettings);
    setOpen(false);
  };

  const handleAcceptSelected = () => {
    saveSettings(settings);
    setOpen(false);
  };

  const handleRejectAll = () => {
    const minimalSettings = {
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    setSettings(minimalSettings);
    saveSettings(minimalSettings);
    setOpen(false);
  };

  const saveSettings = (cookieSettings: CookieSettings) => {
    // Save consent to localStorage
    localStorage.setItem('cookie-consent', 'true');
    localStorage.setItem('cookie-settings', JSON.stringify(cookieSettings));
    
    // Here you would typically set actual cookies based on the settings
    // For example, if analytics is true, you might initialize your analytics service
    // This is placeholder logic
    if (cookieSettings.analytics) {
      console.log('Analytics cookies enabled');
      // Initialize analytics
    }
    
    if (cookieSettings.marketing) {
      console.log('Marketing cookies enabled');
      // Initialize marketing pixels/cookies
    }
  };

  const toggleSetting = (key: keyof CookieSettings) => {
    if (key === 'necessary') return; // Necessary cookies can't be toggled
    
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" className="h-[90vh] sm:h-auto sm:max-h-[85vh] rounded-t-lg">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-2xl">Cookie Preferences</SheetTitle>
          <SheetDescription>
            MoonVault uses cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. By clicking "Accept All", you consent to our use of cookies.
          </SheetDescription>
        </SheetHeader>
        
        <div className="py-4 overflow-y-auto">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="necessary">
              <AccordionTrigger className="text-md">
                Necessary Cookies
                <div className="ml-4 text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                  Always On
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These cookies are essential for the proper functioning of our website. They enable basic functions like page navigation, secure areas access, and recognizing your account login status. The website cannot function properly without these cookies.
                </p>
                <div className="flex items-center justify-between">
                  <Label htmlFor="necessary-cookies" className="flex items-center">
                    <span className="font-medium">Required</span>
                  </Label>
                  <Switch 
                    id="necessary-cookies" 
                    checked={settings.necessary} 
                    disabled={true} 
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="functional">
              <AccordionTrigger>Functional Cookies</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These cookies enable enhanced functionality and personalization. They may be set by us or by third-party providers whose services we have added to our pages. If you disable these cookies, some or all of these features may not work properly.
                </p>
                <div className="flex items-center justify-between">
                  <Label htmlFor="functional-cookies" className="flex items-center">
                    <span className="font-medium">Enable Functional Cookies</span>
                  </Label>
                  <Switch 
                    id="functional-cookies" 
                    checked={settings.functional} 
                    onCheckedChange={() => toggleSetting('functional')} 
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="analytics">
              <AccordionTrigger>Analytics Cookies</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us know which pages are the most and least popular and see how visitors move around the site.
                </p>
                <div className="flex items-center justify-between">
                  <Label htmlFor="analytics-cookies" className="flex items-center">
                    <span className="font-medium">Enable Analytics Cookies</span>
                  </Label>
                  <Switch 
                    id="analytics-cookies" 
                    checked={settings.analytics} 
                    onCheckedChange={() => toggleSetting('analytics')} 
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="marketing">
              <AccordionTrigger>Marketing Cookies</AccordionTrigger>
              <AccordionContent>
                <p className="text-sm text-muted-foreground mb-4">
                  These cookies are used to track visitors across websites. The intention is to display ads that are relevant and engaging for the individual user and thereby more valuable for publishers and third-party advertisers.
                </p>
                <div className="flex items-center justify-between">
                  <Label htmlFor="marketing-cookies" className="flex items-center">
                    <span className="font-medium">Enable Marketing Cookies</span>
                  </Label>
                  <Switch 
                    id="marketing-cookies" 
                    checked={settings.marketing} 
                    onCheckedChange={() => toggleSetting('marketing')} 
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          
          <div className="mt-6 text-sm text-muted-foreground">
            <p>
              For more information about how we use cookies and your personal data, please read our{" "}
              <Link href="/legal/privacy-policy">
                <a className="text-primary underline">Privacy Policy</a>
              </Link>.
            </p>
          </div>
        </div>
        
        <SheetFooter className="flex-col sm:flex-row gap-3 sm:justify-between border-t pt-4">
          <div className="order-last sm:order-first">
            <Button variant="ghost" onClick={handleRejectAll}>
              Reject All
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" onClick={handleAcceptSelected}>
              Accept Selected
            </Button>
            <Button onClick={handleAcceptAll}>
              Accept All
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default CookieConsent;