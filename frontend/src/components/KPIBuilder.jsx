import React, { useState } from 'react';
import toast from 'react-hot-toast';

const KPIBuilder = ({ onUpdate, onSave, loading }) => {
  const [metric, setMetric] = useState('count');
  const [filters, setFilters] = useState({
    class: '',
    vest: '',
    speed_min: '',
    from: '',
    to: ''
  });
  const [groupBy, setGroupBy] = useState([]);
  const [timeBucket, setTimeBucket] = useState('1h');
  const [chartType, setChartType] = useState('line');
  const [kpiName, setKpiName] = useState('');

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleGroupByChange = (e) => {
    const value = e.target.value;
    if (e.target.checked) {
      setGroupBy([...groupBy, value]);
    } else {
      setGroupBy(groupBy.filter(g => g !== value));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate({ metric, filters, groupBy, timeBucket, chartType });
  };

  const handleSave = () => {
    if (!kpiName) {
      toast.error("Please enter a KPI name", {
        icon: '⚠️',
      });
      return;
    }
    onSave({ name: kpiName, metric, filters, group_by: groupBy, chart_type: chartType });
    setKpiName(''); // Clear the input after save
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm p-6 shadow-xl rounded-2xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </div>
          KPI Builder
        </h2>
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">Configure</span>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></span>
            Metric Type
          </label>
          <select value={metric} onChange={(e) => setMetric(e.target.value)} className="w-full border-slate-300 rounded-xl shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 bg-white hover:border-blue-400 cursor-pointer py-2.5 px-4">
            <option value="count">📊 Event Count</option>
            <option value="unique_ids">🔢 Unique IDs</option>
            <option value="avg_speed">⚡ Average Speed</option>
            <option value="vest_violations">🦺 Vest Violations</option>
            <option value="close_calls">⚠️ Close Calls</option>
          </select>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-blue-50/30 p-4 rounded-xl border border-slate-200/50">
          <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center">
            <svg className="w-4 h-4 mr-1.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Class</label>
              <input type="text" name="class" value={filters.class} onChange={handleFilterChange} className="w-full border-slate-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm py-2 px-3 transition-all duration-200" placeholder="human,vehicle" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Vest Status</label>
              <input type="text" name="vest" value={filters.vest} onChange={handleFilterChange} className="w-full border-slate-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm py-2 px-3 transition-all duration-200" placeholder="0 or 1" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Min Speed</label>
              <input type="number" step="0.1" name="speed_min" value={filters.speed_min} onChange={handleFilterChange} className="w-full border-slate-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm py-2 px-3 transition-all duration-200" placeholder="1.5 m/s" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Time Bucket</label>
              <select value={timeBucket} onChange={(e) => setTimeBucket(e.target.value)} className="w-full border-slate-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm py-2 px-3 transition-all duration-200 cursor-pointer">
                <option value="1m">⏱️ 1 Minute</option>
                <option value="1h">🕐 1 Hour</option>
                <option value="1d">📅 1 Day</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-2"></span>
            Group By
          </label>
          <div className="flex flex-wrap gap-2">
            {['time_bucket', 'class', 'vest'].map(g => (
              <label key={g} className={`inline-flex items-center px-4 py-2 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                groupBy.includes(g) 
                  ? 'bg-blue-50 border-blue-300 text-blue-700 shadow-md' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}>
                <input type="checkbox" value={g} checked={groupBy.includes(g)} onChange={handleGroupByChange} className="rounded text-blue-600 focus:ring-blue-500 border-gray-300 mr-2" />
                <span className="text-sm font-medium capitalize">{g.replace('_', ' ')}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2"></span>
            Chart Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { type: 'line', icon: '📈', label: 'Line' },
              { type: 'bar', icon: '📊', label: 'Bar' },
              { type: 'area', icon: '📉', label: 'Area' }
            ].map(({ type, icon, label }) => (
              <button
                key={type}
                type="button"
                onClick={() => setChartType(type)}
                className={`py-3 px-3 text-sm font-semibold rounded-xl border-2 transition-all duration-200 ${
                  chartType === type 
                    ? 'bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-600 text-white shadow-lg scale-105' 
                    : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <div className="flex flex-col items-center">
                  <span className="text-lg mb-1">{icon}</span>
                  <span>{label}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3.5 rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-bold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating Chart...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Update Chart
              </>
            )}
          </button>
          
          <div className="mt-4 bg-gradient-to-r from-emerald-50 to-teal-50 p-3 rounded-xl border border-emerald-200/50">
            <div className="flex items-center space-x-2">
              <input 
                type="text" 
                value={kpiName} 
                onChange={(e) => setKpiName(e.target.value)} 
                placeholder="💾 Name this KPI to save..." 
                className="flex-1 border-slate-300 rounded-lg shadow-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 text-sm py-2.5 px-3 transition-all duration-200" 
              />
              <button 
                type="button" 
                onClick={handleSave} 
                className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-2.5 rounded-lg hover:from-emerald-700 hover:to-teal-700 font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 flex items-center space-x-1 transform hover:scale-105"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default KPIBuilder;
