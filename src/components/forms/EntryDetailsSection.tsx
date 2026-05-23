
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProductionData } from '@/types/production';

interface EntryDetailsSectionProps {
  formData: Partial<ProductionData>;
  onUpdate: (field: string, value: any) => void;
}

export const EntryDetailsSection = ({ formData, onUpdate }: EntryDetailsSectionProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Entry Details</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={formData.date || ''}
            onChange={(e) => onUpdate('date', e.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="timestamp">Time</Label>
          <Input
            id="timestamp"
            type="time"
            value={formData.timestamp || '05:00:00'}
            onChange={(e) => onUpdate('timestamp', e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
};
