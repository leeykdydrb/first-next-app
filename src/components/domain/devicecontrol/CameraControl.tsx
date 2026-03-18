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

interface CameraSettings {
  left: { exposure: number; gain: number };
  right: { exposure: number; gain: number };
}

interface CameraControlProps {
  settings: CameraSettings;
  onApply: (settings: CameraSettings) => void;
  onCancel: () => void;
}

export default function CameraControl({ settings, onApply, onCancel }: CameraControlProps) {
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(settings);

  // 외부에서 설정값이 변경되면 내부 상태도 업데이트
  useEffect(() => {
    setCameraSettings(settings);
  }, [settings]);

  const handleSettingChange = (camera: 'left' | 'right', field: 'exposure' | 'gain', value: string) => {
    setCameraSettings(prev => ({
      ...prev,
      [camera]: {
        ...prev[camera],
        [field]: parseFloat(value)
      }
    }));
  };

  const handleApply = () => {
    onApply(cameraSettings);
  };

  const handleCancel = () => {
    setCameraSettings({
      left: { exposure: 0.5, gain: 6 },
      right: { exposure: 0.5, gain: 6 }
    });
    onCancel();
  };

  return (
    <Card className="py-2 gap-2 h-full flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">카메라 제어</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <Tabs defaultValue="left" className="w-full flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="left" className="data-[state=active]:bg-gray-400 data-[state=active]:text-white">
              Cam_Left
            </TabsTrigger>
            <TabsTrigger value="right" className="data-[state=active]:bg-gray-400 data-[state=active]:text-white">
              Cam_Right
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="left" className="flex-1 flex flex-col space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exposure-left">노출(ms)</Label>
                <Select 
                  value={cameraSettings.left.exposure.toFixed(1)} 
                  onValueChange={(value) => handleSettingChange('left', 'exposure', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.1">0.1</SelectItem>
                    <SelectItem value="0.5">0.5</SelectItem>
                    <SelectItem value="1.0">1.0</SelectItem>
                    <SelectItem value="2.0">2.0</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gain-left">게인(dB)</Label>
                <Select 
                  value={cameraSettings.left.gain.toString()} 
                  onValueChange={(value) => handleSettingChange('left', 'gain', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6">6</SelectItem>
                    <SelectItem value="12">12</SelectItem>
                    <SelectItem value="18">18</SelectItem>
                    <SelectItem value="24">24</SelectItem>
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
          
          <TabsContent value="right" className="flex-1 flex flex-col space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="exposure-right">노출(ms)</Label>
                <Select 
                  value={cameraSettings.right.exposure.toFixed(1)} 
                  onValueChange={(value) => handleSettingChange('right', 'exposure', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.1">0.1</SelectItem>
                    <SelectItem value="0.5">0.5</SelectItem>
                    <SelectItem value="1.0">1.0</SelectItem>
                    <SelectItem value="2.0">2.0</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="gain-right">게인(dB)</Label>
                <Select 
                  value={cameraSettings.right.gain.toString()} 
                  onValueChange={(value) => handleSettingChange('right', 'gain', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="6">6</SelectItem>
                    <SelectItem value="12">12</SelectItem>
                    <SelectItem value="18">18</SelectItem>
                    <SelectItem value="24">24</SelectItem>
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
