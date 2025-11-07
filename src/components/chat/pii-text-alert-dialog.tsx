'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useEffect, useState, useMemo } from 'react';
import { analyzeAndFlagPii } from '@/ai/flows/analyze-and-flag-pii';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface PiiRegion {
  text: string;
  type: string;
}

interface PiiTextAlertDialogProps {
  originalText: string;
  onConfirm: (redactedText: string) => void;
  onCancel: () => void;
}

export function PiiTextAlertDialog({ originalText, onConfirm, onCancel }: PiiTextAlertDialogProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [piiResult, setPiiResult] = useState<{ containsPii: boolean; piiRegions: PiiRegion[] } | null>(null);
  const [selectedRedactions, setSelectedRedactions] = useState<string[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const analyzeText = async () => {
      // Create a dummy image for text analysis
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'black';
        ctx.font = '16px Arial';
        ctx.fillText(originalText, 10, 50);
      }
      const dummyImageDataUri = canvas.toDataURL();

      try {
        const result = await analyzeAndFlagPii({ imageDataUri: dummyImageDataUri });
        if (!result.containsPii) {
          onConfirm(originalText);
        } else {
          setPiiResult(result);
          setSelectedRedactions(result.piiRegions.map(r => r.text));
        }
      } catch (error) {
        console.error('PII analysis failed:', error);
        toast({
            variant: 'destructive',
            title: 'PII Analysis Failed',
            description: 'Could not analyze text for PII. You can send it as is or cancel.',
        });
        // In case of analysis failure, we allow sending the original text.
        setPiiResult({ containsPii: false, piiRegions: [] });
      } finally {
        setAnalysisLoading(false);
      }
    };

    analyzeText();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalText]);

  const allPiiRegions = useMemo(() => piiResult?.piiRegions.map(r => r.text) ?? [], [piiResult]);

  const redactedPreviewText = useMemo(() => {
    if (!piiResult || selectedRedactions.length === 0) {
      return originalText;
    }
    let redactedText = originalText;
    selectedRedactions.forEach(textToRedact => {
      redactedText = redactedText.replace(new RegExp(textToRedact.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '****');
    });
    return redactedText;
  }, [originalText, piiResult, selectedRedactions]);


  const handleClose = (open: boolean) => {
    if (!open) {
      onCancel();
    }
    setIsOpen(open);
  };
  
  const handleToggleRedaction = (text: string) => {
    setSelectedRedactions(prev => 
      prev.includes(text) ? prev.filter(t => t !== text) : [...prev, text]
    );
  };

  const handleSelectAll = () => setSelectedRedactions(allPiiRegions);
  const handleClearAll = () => setSelectedRedactions([]);
  
  const handleConfirm = () => {
      onConfirm(redactedPreviewText);
  }

  if (!piiResult?.containsPii && !analysisLoading) {
      return null;
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-4xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            PII Redaction Review
          </AlertDialogTitle>
          <AlertDialogDescription>
            We found potential PII in your message. Review and select items to redact before sending.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {analysisLoading && (
            <div className="flex flex-col items-center justify-center gap-4 py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">Scanning for PII...</span>
            </div>
        )}

        {!analysisLoading && piiResult?.containsPii && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 flex flex-col gap-2">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">{piiResult.piiRegions.length} items found</h3>
                <div className="flex gap-2">
                    <Button variant="link" size="sm" onClick={handleSelectAll} className="p-0 h-auto">Redact All</Button>
                    <Button variant="link" size="sm" onClick={handleClearAll} className="p-0 h-auto">Clear All</Button>
                </div>
              </div>
              <ScrollArea className="h-48 border rounded-md">
                <div className="p-2 space-y-2">
                  {piiResult.piiRegions.map((region, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                        <div className="flex items-start gap-2">
                            <Checkbox 
                                id={`pii-text-${index}`}
                                checked={selectedRedactions.includes(region.text)}
                                onCheckedChange={() => handleToggleRedaction(region.text)}
                            />
                            <label htmlFor={`pii-text-${index}`} className="text-sm">
                                <p className="font-medium text-foreground leading-tight">{region.text}</p>
                                <p className="text-xs text-muted-foreground">{region.type}</p>
                            </label>
                        </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="md:col-span-2 grid grid-rows-2 gap-4">
                <div>
                    <h4 className="font-semibold text-sm mb-2">Original Message</h4>
                    <div className="text-sm p-3 border rounded-md bg-muted/20 h-24 overflow-y-auto">
                        {originalText}
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-sm mb-2">Redacted Preview</h4>
                     <div className="text-sm p-3 border rounded-md bg-muted/20 h-24 overflow-y-auto">
                        {redactedPreviewText}
                    </div>
                </div>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={analysisLoading}>
            {analysisLoading ? 'Scanning...' : `Confirm & Send`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
