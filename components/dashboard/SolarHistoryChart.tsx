'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// 💡 1. page.tsx에서 넘겨주는 deviceId를 받을 수 있도록 Props를 추가합니다.
export default function SolarHistoryChart({ deviceId }: { deviceId: string }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const today = new Date();
    const start = new Date();
    start.setDate(today.getDate() - 6);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(today.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (startDate && endDate && deviceId) {
      fetchHistoryData();
    }
  }, [startDate, endDate, deviceId]);

  const fetchHistoryData = async () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (start > end) {
      alert('시작 날짜는 종료 날짜보다 이전이어야 합니다.');
      return;
    }

    const diffDays = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays > 6) { 
      alert('데이터는 최대 7일(일주일)까지만 조회할 수 있습니다.');
      const maxStart = new Date(end);
      maxStart.setDate(end.getDate() - 6);
      setStartDate(maxStart.toISOString().split('T')[0]);
      return;
    }

    try {
      const res = await fetch(`/api/history-proxy?device_id=${deviceId}&start=${startDate}&end=${endDate}`);
      
      if (!res.ok) {
        throw new Error('데이터를 불러오는데 실패했습니다.');
      }

      const data = await res.json();
      
      setChartData(data);
      
    } catch (error) {
      console.error(error);
      alert('차트 데이터를 가져오지 못했습니다. 서버 상태를 확인해주세요.');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-5 mb-6 w-full border border-gray-100">
      <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          📊 주간 발전량 추이
        </h2>
        
        <div className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg border border-gray-200">
          <input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)} 
            className="bg-transparent outline-none cursor-pointer" 
          />
          <span className="text-gray-400 font-bold">~</span>
          <input 
            type="date" 
            value={endDate} 
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setEndDate(e.target.value)} 
            className="bg-transparent outline-none cursor-pointer" 
          />
        </div>
      </div>

<div className="w-full overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar">
          <div style={{ minWidth: `${Math.max(chartData.length * 40, 800)}px`, height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} tickMargin={10} />
                
                <YAxis 
                  yAxisId="left" 
                  tick={{ fontSize: 11, fill: '#F59E0B' }} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(value) => `${Number(value).toFixed(1)} kW`} 
                />
                
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  tick={{ fontSize: 11, fill: '#10B981' }} 
                  axisLine={false} 
                  tickLine={false}
                  domain={[0, 1]}
                  tickFormatter={(value) => `${(Number(value) * 100).toFixed(0)}%`} 
                />
                
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                  formatter={(value: number, name: string) => {
                    if (name === "배터리 잔량") {
                      return [`${(value * 100).toFixed(1)}%`, name];
                    }
                    return [`${value.toFixed(2)} kW`, name];
                  }}
                />
                <Legend verticalAlign="top" height={36} />
                
                <Line 
                  yAxisId="left" 
                  type="monotone" 
                  dataKey="solar" 
                  name="태양광 발전" 
                  stroke="#F59E0B" 
                  strokeWidth={3} 
                  dot={false} 
                  activeDot={{ r: 6 }} 
                />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="battery" 
                  name="배터리 잔량" 
                  stroke="#10B981" 
                  strokeWidth={3} 
                  dot={false} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
    </div>
  );
}