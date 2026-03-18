'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { X, Save, Trash2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

type Device = {
  id: string;
  line: string;
  serialNumber: string;
  ip: string;
  registDate: string;
  hardwareCount: number;
  serviceCount: number;
  model?: string;
  gpu?: string;
  hostname?: string;
};

interface DeviceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  device: Device | null;
  onSave: (device: Device) => void;
  onDelete: (deviceId: string) => void;
}

export default function DeviceDialog({ isOpen, onClose, device, onSave, onDelete }: DeviceDialogProps) {

  const [formData, setFormData] = useState<Device>({
    id: '',
    line: '',
    serialNumber: '',
    ip: '',
    registDate: '',
    hardwareCount: 0,
    serviceCount: 0,
    model: '',
    gpu: '',
    hostname: '',
  });

  React.useEffect(() => {
    if (device) {
      setFormData({
        ...device,
        model: device.model || 'NVIDIA Jetson AGX Orin Developer Kit',
        gpu: device.gpu || 'Ampere GPU with 2048 CUDA cores',
        hostname: device.hostname || 'Ubuntu',
      });
    }
  }, [device]);


  const handleSave = () => {
    if (device) {
      onSave(formData);
      onClose();
    }
  };

  const handleDelete = () => {
    if (device) {
      onDelete(device.id);
      onClose();
    }
  };

  const handleInputChange = (field: keyof Device, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!device) return null;

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="h-full w-[500px] ml-auto">
        {/* Header */}
        <DrawerHeader className="flex flex-row items-center justify-between border-b">
          <DrawerTitle className="text-lg font-semibold">디바이스 수정</DrawerTitle>
          <DrawerDescription />
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </DrawerHeader>

         {/* Content */}
         <div className="flex-1 overflow-y-auto px-6">
           <Accordion type="multiple" defaultValue={["basicInfo"]} className="w-full">
             <AccordionItem value="basicInfo">
               <AccordionTrigger className="text-sm font-medium">
                 기본 정보
               </AccordionTrigger>
               <AccordionContent>
                 <div className="space-y-4 pt-4">
                   <div className="space-y-2">
                     <Label htmlFor="serialNumber">Serial Number</Label>
                     <Input
                       id="serialNumber"
                       value={formData.serialNumber}
                       onChange={(e) => handleInputChange('serialNumber', e.target.value)}
                     />
                   </div>
                   
                   <div className="space-y-2">
                     <Label htmlFor="model">Model</Label>
                     <Input
                       id="model"
                       value={formData.model || ''}
                       onChange={(e) => handleInputChange('model', e.target.value)}
                     />
                   </div>
                   
                   <div className="space-y-2">
                     <Label htmlFor="gpu">GPU</Label>
                     <Input
                       id="gpu"
                       value={formData.gpu || ''}
                       onChange={(e) => handleInputChange('gpu', e.target.value)}
                     />
                   </div>
                   
                   <div className="space-y-2">
                     <Label htmlFor="hostname">Hostname</Label>
                     <Input
                       id="hostname"
                       value={formData.hostname || ''}
                       onChange={(e) => handleInputChange('hostname', e.target.value)}
                     />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label htmlFor="ip">IP</Label>
                       <Input
                         id="ip"
                         value={formData.ip}
                         onChange={(e) => handleInputChange('ip', e.target.value)}
                       />
                     </div>
                     
                     <div className="space-y-2">
                       <Label htmlFor="line">Line</Label>
                       <Select value={formData.line} onValueChange={(value) => handleInputChange('line', value)}>
                         <SelectTrigger className="w-full">
                           <SelectValue placeholder="라인을 선택하세요" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="2CCL">2CCL</SelectItem>
                           <SelectItem value="5CCL">5CCL</SelectItem>
                           <SelectItem value="7CCL">7CCL</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                   </div>
                 </div>
               </AccordionContent>
             </AccordionItem>

             <AccordionItem value="hardwareInfo">
               <AccordionTrigger className="text-sm font-medium">
                 연결 하드웨어 정보
               </AccordionTrigger>
               <AccordionContent>
                 <div className="pt-4">
                   <p className="text-sm text-muted-foreground">하드웨어 정보가 여기에 표시됩니다.</p>
                 </div>
               </AccordionContent>
             </AccordionItem>

             <AccordionItem value="serviceInfo">
               <AccordionTrigger className="text-sm font-medium">
                 서비스 정보
               </AccordionTrigger>
               <AccordionContent>
                 <div className="pt-4">
                   <p className="text-sm text-muted-foreground">서비스 정보가 여기에 표시됩니다.</p>
                 </div>
               </AccordionContent>
             </AccordionItem>
           </Accordion>
         </div>

        {/* Footer */}
        <DrawerFooter className="border-t">
          <div className="flex justify-end gap-2">
            <Button 
              onClick={handleSave}
              className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
               Delete
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
