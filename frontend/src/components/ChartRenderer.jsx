import React from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ChartRenderer = ({ data, meta, chartType, loading }) => {
  // Loading State
  if (loading) {
    return (
      <div className="bg-white/90 backdrop-blur-sm p-8 shadow-xl rounded-2xl border border-slate-200/50 h-96 flex flex-col items-center justify-center">
        <div className="relative">
          <svg className="animate-spin h-12 w-12 text-blue-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 bg-blue-500 rounded-full animate-pulse"></div>
          </div>
        </div>
        <p className="text-slate-600 font-semibold text-lg">Loading analytics...</p>
        <p className="text-slate-400 text-sm mt-1">Processing data</p>
      </div>
    );
  }

  // Empty State
  if (!data || data.length === 0) {
    return (
      <div className="bg-white/90 backdrop-blur-sm p-8 shadow-xl rounded-2xl border border-slate-200/50 h-96 flex flex-col items-center justify-center text-center">
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 p-6 rounded-2xl mb-5 shadow-inner">
          <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No Data Available</h3>
        <p className="text-slate-500 max-w-sm leading-relaxed">Try adjusting your filters or selecting a different metric to visualize your analytics.</p>
        <div className="mt-4 flex items-center space-x-2 text-sm text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Check your date range and filters</span>
        </div>
      </div>
    );
  }

  // Data processing for Recharts
  const processedData = [];
  const keys = new Set();
  
  let xKey = 'time';
  let groupKey = null;

  if (data[0].time) {
    xKey = 'time';
    if (data[0].class) groupKey = 'class';
    else if (data[0].vest !== undefined) groupKey = 'vest';
  } else if (data[0].class) {
    xKey = 'class';
  } else if (data[0].vest !== undefined) {
    xKey = 'vest';
  } else {
    xKey = 'index';
    data.forEach((d, i) => d.index = i);
  }

  if (groupKey) {
    const map = {};
    data.forEach(item => {
      const xVal = item[xKey];
      if (!map[xVal]) map[xVal] = { [xKey]: xVal };
      const gVal = item[groupKey];
      map[xVal][gVal] = item.value;
      keys.add(gVal);
    });
    for (const k in map) {
      processedData.push(map[k]);
    }
    if (xKey === 'time') {
      processedData.sort((a, b) => new Date(a.time) - new Date(b.time));
    }
  } else {
    processedData.push(...data);
    keys.add('value');
  }

  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const renderChart = () => {
    const commonProps = {
      data: processedData,
      margin: { top: 10, right: 30, left: 0, bottom: 0 }
    };

    const renderSeries = () => {
      return Array.from(keys).map((key, index) => {
        const color = colors[index % colors.length];
        if (chartType === 'line') return <Line type="monotone" dataKey={key} stroke={color} strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} key={key} />;
        if (chartType === 'bar') return <Bar dataKey={key} fill={color} radius={[4, 4, 0, 0]} key={key} />;
        if (chartType === 'area') return <Area type="monotone" dataKey={key} stroke={color} fill={color} fillOpacity={0.3} key={key} />;
        return null;
      });
    };

    const ChartComponent = chartType === 'bar' ? BarChart : (chartType === 'area' ? AreaChart : LineChart);

    return (
      <ResponsiveContainer width="100%" height={400}>
        <ChartComponent {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis 
            dataKey={xKey} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748B', fontSize: 12 }} 
            dy={10}
            tickFormatter={(val) => xKey === 'time' ? new Date(val).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : val}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#64748B', fontSize: 12 }} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            itemStyle={{ color: '#1E293B' }}
            labelStyle={{ color: '#64748B', marginBottom: '4px' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          {renderSeries()}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm p-6 shadow-xl rounded-2xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 capitalize">
              {meta.metric ? meta.metric.replace('_', ' ') : 'Chart'} Analysis
            </h3>
            <p className="text-xs text-slate-500">Real-time data visualization</p>
          </div>
        </div>
        {meta.bucket && (
          <span className="bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 text-xs font-bold px-4 py-2 rounded-full border border-blue-200 shadow-sm">
            ⏱️ {meta.bucket} Interval
          </span>
        )}
      </div>
      {renderChart()}
      <div className="mt-4 flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-100">
        <span className="flex items-center">
          <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
          Live data
        </span>
        <span>{data.length} data points</span>
      </div>
    </div>
  );
};

export default ChartRenderer;
