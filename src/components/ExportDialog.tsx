'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  exportToExcel,
  exportToCSV,
  exportToMarkdown,
  exportToJSON,
  type ExportData
} from '@/lib/exportUtils';

interface ExportDialogProps {
  data: ExportData[];
  dateFilter: string;
}

export default function ExportDialog({ data, dateFilter }: ExportDialogProps) {
  const { t } = useLanguage();
  const [format, setFormat] = useState<'xlsx' | 'csv' | 'md' | 'json'>('xlsx');
  const [source, setSource] = useState<'all' | 'detailed' | 'legacy' | 'separate'>('all');
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      let exportData = data;
      
      // Filter by source
      if (source === 'detailed') {
        exportData = data.filter(item => item.source === 'detailed');
      } else if (source === 'legacy') {
        exportData = data.filter(item => item.source === 'legacy');
      }
      
      const timestamp = new Date().toISOString().split('T')[0];
      const baseFilename = `assessment_data_${dateFilter}_${timestamp}`;
      
      switch (format) {
        case 'xlsx':
          const separate = source === 'separate';
          exportToExcel(exportData, `${baseFilename}.xlsx`, separate);
          break;
        case 'csv':
          exportToCSV(exportData, `${baseFilename}.csv`);
          break;
        case 'md':
          exportToMarkdown(exportData, `${baseFilename}.md`);
          break;
        case 'json':
          exportToJSON(exportData, `${baseFilename}.json`);
          break;
      }
    } catch (error) {
      console.error('Export error:', error);
    }
    setLoading(false);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <Download className="h-4 w-4 mr-2" />
          {t.overview.exportData}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{t.export.exportOptions}</DialogTitle>
          <DialogDescription>
            {t.allData.showing} {data.length} {t.allData.submissions}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          {/* Format Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t.export.selectFormat}</Label>
            <RadioGroup value={format} onValueChange={(value) => setFormat(value as any)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="xlsx" id="xlsx" />
                <Label htmlFor="xlsx" className="font-normal cursor-pointer">
                  Excel (.xlsx) - {source === 'separate' ? 'Multiple Sheets' : 'Single Sheet'} with Styled Headers
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="font-normal cursor-pointer">
                  CSV (.csv) - Comma-separated values
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="md" id="md" />
                <Label htmlFor="md" className="font-normal cursor-pointer">
                  Markdown (.md) - Table format
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="font-normal cursor-pointer">
                  JSON (.json) - Structured data
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Source Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t.export.selectSource}</Label>
            <RadioGroup value={source} onValueChange={(value) => setSource(value as any)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="font-normal cursor-pointer">
                  {t.export.allData} ({data.length} records)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="detailed" id="detailed" />
                <Label htmlFor="detailed" className="font-normal cursor-pointer">
                  {t.export.detailedOnly} ({data.filter(d => d.source === 'detailed').length} records)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="legacy" id="legacy" />
                <Label htmlFor="legacy" className="font-normal cursor-pointer">
                  {t.export.legacyOnly} ({data.filter(d => d.source === 'legacy').length} records)
                </Label>
              </div>
              {format === 'xlsx' && (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="separate" id="separate" />
                  <Label htmlFor="separate" className="font-normal cursor-pointer">
                    {t.export.separateSheets}
                  </Label>
                </div>
              )}
            </RadioGroup>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <DialogTrigger asChild>
            <Button variant="outline">Cancel</Button>
          </DialogTrigger>
          <Button onClick={handleExport} disabled={loading}>
            <Download className="h-4 w-4 mr-2" />
            {loading ? t.overview.exporting : t.export.download}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
