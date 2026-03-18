'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Check, X } from 'lucide-react';

interface LightingSettings {
  channel1: number;
  channel2: number;
  channel3: number;
  channel4: number;
}

interface LightingControlProps {
  settings: LightingSettings;
  onApply: (settings: LightingSettings) => void;
  onCancel: () => void;
}

export default function LightingControl({ settings, onApply, onCancel }: LightingControlProps) {
  const [lightingSettings, setLightingSettings] = useState<LightingSettings>(settings);

  // 외부에서 설정값이 변경되면 내부 상태도 업데이트
  useEffect(() => {
    setLightingSettings(settings);
  }, [settings]);

  const handleSettingChange = (channel: string, value: string) => {
    setLightingSettings(prev => ({
      ...prev,
      [channel]: parseInt(value)
    }));
  };

  const handleApply = () => {
    onApply(lightingSettings);
  };

  const handleCancel = () => {
    setLightingSettings({
      channel1: 255,
      channel2: 255,
      channel3: 255,
      channel4: 255
    });
    onCancel();
  };

  return (
    <Card className="py-2 gap-2 h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">조명 제어</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <Tabs defaultValue="light" className="w-full flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-1">
            <TabsTrigger value="light" className="data-[state=active]:bg-gray-400 data-[state=active]:text-white">
              Light
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="light" className="flex-1 flex flex-col space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="channel1">채널1 밝기</Label>
                <Select 
                  value={lightingSettings.channel1.toString()} 
                  onValueChange={(value) => handleSettingChange('channel1', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 256 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="channel2">채널2 밝기</Label>
                <Select 
                  value={lightingSettings.channel2.toString()} 
                  onValueChange={(value) => handleSettingChange('channel2', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 256 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="channel3">채널3 밝기</Label>
                <Select 
                  value={lightingSettings.channel3.toString()} 
                  onValueChange={(value) => handleSettingChange('channel3', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 256 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="channel4">채널4 밝기</Label>
                <Select 
                  value={lightingSettings.channel4.toString()} 
                  onValueChange={(value) => handleSettingChange('channel4', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 256 }, (_, i) => (
                      <SelectItem key={i} value={i.toString()}>{i}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-auto">
              <Button 
                onClick={handleApply}
                className="bg-gray-600 hover:bg-gray-700 cursor-pointer"
              >
                <Check className="h-4 w-4 mr-2" />
                Apply
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleCancel}
                className="cursor-pointer"
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
