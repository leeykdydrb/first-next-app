'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';

const deviceData = [
  {
    id: 'Jetson01',
    status: '정상',
    ip: '192.168.2.2',
  },
  {
    id: 'Jetson02',
    status: '정상',
    ip: '192.168.2.3',
  },
];

interface OnDeviceListProps {
  selectedDevice: string;
  onDeviceSelect: (deviceId: string) => void;
}

export default function OnDeviceList({ selectedDevice, onDeviceSelect }: OnDeviceListProps) {
  return (
    <Card className="py-2 gap-2 h-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">OnDevice List</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-4 font-medium text-gray-700">Status</th>
                <th className="text-left py-2 px-4 font-medium text-gray-700">Device ID</th>
                <th className="text-left py-2 px-4 font-medium text-gray-700">IP</th>
              </tr>
            </thead>
            <tbody>
              {deviceData.map((device) => (
                <tr 
                  key={device.id} 
                  className={`border-b hover:bg-gray-50 cursor-pointer ${
                    selectedDevice === device.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => onDeviceSelect(device.id)}
                >
                  <td className="py-2 px-4">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {device.status}
                    </Badge>
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`hover:underline ${
                        selectedDevice === device.id ? 'text-blue-800 font-semibold' : 'text-blue-600'
                      }`}>
                        {device.id}
                      </span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </td>
                  <td className="py-2 px-4 text-gray-600">{device.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
