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
import { redactImage } from '@/ai/flows/redact-image';
import { ShieldAlert, Loader2, Check, ChevronsUpDown } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface PiiRegion {
  text: string;
  type: string;
}

interface PiiAlertDialogProps {
  imageDataUrl: string;
  onConfirm: (redactionsToApply: string[]) => void;
  onCancel: () => void;
}

export function PiiAlertDialog({ imageDataUrl, onConfirm, onCancel }: PiiAlertDialogProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [piiResult, setPiiResult] = useState<{ containsPii: boolean; piiRegions: PiiRegion[] } | null>(null);
  const [selectedRedactions, setSelectedRedactions] = useState<string[]>([]);
  const [redactionPreviewLoading, setRedactionPreviewLoading] = useState(false);
  const [redactedPreviewUrl, setRedactedPreviewUrl] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const analyzeImage = async () => {
      try {
        const result = await analyzeAndFlagPii({ imageDataUri: imageDataUrl });
        if (!result.containsPii) {
          onConfirm([]);
        } else {
          setPiiResult(result);
          setSelectedRedactions(result.piiRegions.map(r => r.text));
        }
      } catch (error) {
        console.error('PII analysis failed:', error);
        toast({
            variant: 'destructive',
            title: 'PII Analysis Failed',
            description: 'Could not analyze image for PII. You can send it as is or cancel.',
        });
        setPiiResult({ containsPii: true, piiRegions: [] });
      } finally {
        setAnalysisLoading(false);
      }
    };

    analyzeImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageDataUrl]);

  const allPiiRegions = useMemo(() => piiResult?.piiRegions.map(r => r.text) ?? [], [piiResult]);

  useEffect(() => {
    if (selectedRedactions.length > 0) {
      const timer = setTimeout(async () => {
        setRedactionPreviewLoading(true);
        try {
          const result = await redactImage({ imageDataUri: imageDataUrl, redactions: selectedRedactions });
          setRedactedPreviewUrl(result.redactedImageDataUri);
        } catch (error) {
          console.error('Redaction preview failed:', error);
          setRedactedPreviewUrl(null); // Clear preview on failure
        } finally {
          setRedactionPreviewLoading(false);
        }
      }, 500); // Debounce preview generation
      return () => clearTimeout(timer);
    } else {
      setRedactedPreviewUrl(null);
    }
  }, [selectedRedactions, imageDataUrl]);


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

  return (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="max-w-4xl">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            PII Redaction Review
          </AlertDialogTitle>
          <AlertDialogDescription>
            We found potential PII in your image. Review and select items to redact before sending.
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        {analysisLoading && (
            <div className="flex flex-col items-center justify-center gap-4 py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">Scanning for PII...</span>
            </div>
        )}

        {!analysisLoading && piiResult?.containsPii && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* PII List */}
            <div className="md:col-span-1 flex flex-col gap-2">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">{piiResult.piiRegions.length} items found</h3>
                <div className="flex gap-2">
                    <Button variant="link" size="sm" onClick={handleSelectAll} className="p-0 h-auto">Redact All</Button>
                    <Button variant="link" size="sm" onClick={handleClearAll} className="p-0 h-auto">Clear All</Button>
                </div>
              </div>
              <ScrollArea className="h-64 border rounded-md">
                <div className="p-2 space-y-2">
                  {piiResult.piiRegions.map((region, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                        <div className="flex items-start gap-2">
                            <Checkbox 
                                id={`pii-${index}`}
                                checked={selectedRedactions.includes(region.text)}
                                onCheckedChange={() => handleToggleRedaction(region.text)}
                            />
                            <label htmlFor={`pii-${index}`} className="text-sm">
                                <p className="font-medium text-foreground leading-tight">{region.text}</p>
                                <p className="text-xs text-muted-foreground">{region.type}</p>
                            </label>
                        </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Image Previews */}
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                    <h4 className="font-semibold text-center mb-2 text-sm">Original</h4>
                    <Image src={imageDataUrl} alt="Original" width={300} height={200} className="rounded-md w-full object-contain border"/>
                </div>
                <div>
                    <h4 className="font-semibold text-center mb-2 text-sm">Redacted Preview</h4>
                    <div className="relative w-full aspect-[4/3] border rounded-md bg-muted/20 flex items-center justify-center">
                        {redactionPreviewLoading && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
                        {!redactionPreviewLoading && redactedPreviewUrl && <Image src={redactedPreviewUrl} alt="Redacted Preview" layout="fill" className="object-contain"/>}
                        {!redactionPreviewLoading && !redactedPreviewUrl && selectedRedactions.length > 0 && <p className="text-xs text-muted-foreground">Preview unavailable</p>}
                        {!redactionPreviewLoading && selectedRedactions.length === 0 && <p className="text-xs text-muted-foreground text-center p-4">Select items to see a redacted preview</p>}
                    </div>
                </div>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => onConfirm(selectedRedactions)} disabled={analysisLoading || redactionPreviewLoading}>
            {analysisLoading ? 'Scanning...' : `Confirm & Send`}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
