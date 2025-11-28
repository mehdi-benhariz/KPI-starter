import React, { useState, useEffect } from 'react';
import api from './lib/axios';
import KPIBuilder from './components/KPIBuilder';
import ChartRenderer from './components/ChartRenderer';
import toast, { Toaster } from 'react-hot-toast';

function App() {
  const [chartData, setChartData] = useState([]);
  const [chartMeta, setChartMeta] = useState({});
  const [chartType, setChartType] = useState('line');
  const [savedKPIs, setSavedKPIs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchKPIs();
    // Initial fetch for a default view (e.g., last 24h count)
    handleUpdate({
      metric: 'count',
      filters: {},
      groupBy: ['time_bucket'],
      timeBucket: '1h',
      chartType: 'line'
    });
  }, []);

  const fetchKPIs = async () => {
    try {
      const res = await api.get('/api/kpi');
      setSavedKPIs(res.data);
    } catch (err) {
      console.error("Failed to fetch KPIs", err);
      toast.error("Failed to load saved KPIs");
    }
  };

  const handleUpdate = async (params) => {
    setLoading(true);
    setChartType(params.chartType);
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('metric', params.metric);
      if (params.filters.class) queryParams.append('class', params.filters.class);
      if (params.filters.vest) queryParams.append('vest', params.filters.vest);
      if (params.filters.speed_min) queryParams.append('speed_min', params.filters.speed_min);
      if (params.timeBucket) queryParams.append('time_bucket', params.timeBucket);
      if (params.groupBy && params.groupBy.length > 0) queryParams.append('group_by', params.groupBy.join(','));

      const res = await api.get(`/api/aggregate?${queryParams.toString()}`);
      setChartData(res.data.series);
      setChartMeta(res.data.meta);
      toast.success("Chart updated successfully");
    } catch (err) {
      console.error("Failed to fetch data", err);
      toast.error("Failed to fetch data. Please check your filters.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (kpi) => {
    try {
      await api.post('/api/kpi', kpi);
      toast.success(`KPI "${kpi.name}" saved successfully!`, {
        icon: '📊',
        duration: 4000,
      });
      fetchKPIs();
    } catch (err) {
      console.error("Failed to save KPI", err);
      toast.error("Failed to save KPI. Please try again.");
    }
  };

  const loadKPI = (kpi) => {
    toast.loading('Loading KPI...', { duration: 800 });
    handleUpdate({
      metric: kpi.metric,
      filters: kpi.filters || {},
      groupBy: kpi.group_by ? kpi.group_by.split(',') : [],
      timeBucket: '1h', 
      chartType: kpi.chart_type
    });
  };

  const handleDelete = async (kpiId, kpiName, e) => {
    e.stopPropagation(); // Prevent triggering the load function
    
    try {
      await api.delete(`/api/kpi/${kpiId}`);
      toast.success(`KPI "${kpiName}" deleted successfully!`, {
        icon: '🗑️',
        duration: 3000,
      });
      fetchKPIs();
    } catch (err) {
      console.error("Failed to delete KPI", err);
      toast.error("Failed to delete KPI. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50 font-sans text-slate-900">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#1e293b',
            padding: '16px',
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            fontWeight: '500',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                  KPI Dashboard
                </span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-slate-600 hidden sm:block">Real-time Analytics</span>
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar / Controls */}
          <div className="lg:col-span-4 space-y-6">
            <KPIBuilder onUpdate={handleUpdate} onSave={handleSave} loading={loading} />
            
            <div className="bg-white/90 backdrop-blur-sm p-6 shadow-xl rounded-2xl border border-slate-200/50 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-slate-800 flex items-center">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center mr-3 shadow-lg">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                  </div>
                  Saved KPIs
                </h2>
                <span className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">
                  {savedKPIs.length}
                </span>
              </div>
              {savedKPIs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="bg-gradient-to-br from-slate-50 to-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-slate-500 text-sm font-medium">No saved KPIs yet</p>
                  <p className="text-slate-400 text-xs mt-1">Create and save your first KPI</p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {savedKPIs.map((kpi, index) => (
                    <li 
                      key={kpi.id} 
                      className="group relative p-4 border-2 border-slate-200 rounded-xl hover:border-blue-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer transform hover:scale-[1.02] hover:shadow-md" 
                      onClick={() => loadKPI(kpi)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center text-blue-700 font-bold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-700 group-hover:text-blue-700 block">{kpi.name}</span>
                            <span className="text-xs text-slate-500 capitalize">{kpi.metric?.replace('_', ' ')}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={(e) => handleDelete(kpi.id, kpi.name, e)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                            title="Delete KPI"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                          <span className="text-xs font-bold text-slate-400 group-hover:text-blue-600 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-all">
                            Load →
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Main Content / Chart */}
          <div className="lg:col-span-8">
            <ChartRenderer data={chartData} meta={chartMeta} chartType={chartType} loading={loading} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
