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

  // 날짜나 deviceId가 변경될 때마다 데이터를 다시 불러옵니다.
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
      // 💡 2. 가상 데이터 생성 코드를 지우고, 주석 처리했던 실제 API 호출 코드를 살립니다!
      // deviceId 파라미터도 함께 넘겨줍니다.
      const res = await fetch(`/api/solar/history?device_id=${deviceId}&start=${startDate}&end=${endDate}`);
      
      if (!res.ok) {
        throw new Error('데이터를 불러오는데 실패했습니다.');
      }

      const data = await res.json();
      
      // 💡 3. API에서 응답받은 실제 데이터를 차트에 곧바로 세팅합니다.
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
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} tickMargin={10} />
              <YAxis tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              <Legend verticalAlign="top" height={36} />
              <Line type="monotone" dataKey="solar" name="태양광 (kWh)" stroke="#F59E0B" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="battery" name="배터리 (kWh)" stroke="#10B981" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}