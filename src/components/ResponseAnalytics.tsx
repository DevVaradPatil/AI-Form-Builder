'use client';

import { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Form, FormResponse } from '@/types/form';
import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';

interface ResponseAnalyticsProps {
  form: Form;
  responses: FormResponse[];
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'];

export default function ResponseAnalytics({ form, responses }: ResponseAnalyticsProps) {
  const [timeFilter, setTimeFilter] = useState<'week' | 'month' | 'all'>('all');

  const analytics = useMemo(() => {
    if (!responses || responses.length === 0) return null;

    const fieldAnalytics = form.fields.map(field => {
      const fieldResponses = responses.map(r => r.responses[field.id]).filter(v => v !== undefined && v !== null && v !== '');
      
      switch (field.type) {
        case 'multiple-choice':
        case 'checkbox': {
          const counts: Record<string, number> = {};
          fieldResponses.forEach(response => {
            if (Array.isArray(response)) {
              response.forEach(item => {
                counts[item] = (counts[item] || 0) + 1;
              });
            } else {
              counts[response] = (counts[response] || 0) + 1;
            }
          });
          
          return {
            field,
            type: 'categorical',
            data: Object.entries(counts).map(([name, value]) => ({ name, value })),
            totalResponses: fieldResponses.length,
            responseRate: (fieldResponses.length / responses.length) * 100
          };
        }
        
        case 'rating': {
          const ratings: Record<string, number> = {};
          fieldResponses.forEach(response => {
            const rating = String(response);
            ratings[rating] = (ratings[rating] || 0) + 1;
          });
          
          const ratingData = Object.entries(ratings)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([name, value]) => ({ name: `${name} Star${name !== '1' ? 's' : ''}`, value }));
          
          const average = fieldResponses.reduce((sum, val) => sum + Number(val), 0) / fieldResponses.length;
          
          return {
            field,
            type: 'rating',
            data: ratingData,
            average: average.toFixed(1),
            totalResponses: fieldResponses.length,
            responseRate: (fieldResponses.length / responses.length) * 100
          };
        }
        
        case 'number': {
          const numericValues = fieldResponses
            .map(val => Number(val))
            .filter(val => !isNaN(val))
            .sort((a, b) => a - b);
          
          if (numericValues.length === 0) return null;
          
          // Create trend data by mapping values to submission dates
          const trendData = responses
            .map(response => ({
              date: new Date(response.submitted_at).toLocaleDateString(),
              value: Number(response.responses[field.id])
            }))
            .filter(item => !isNaN(item.value))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

          const average = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
          const min = Math.min(...numericValues);
          const max = Math.max(...numericValues);
          
          return {
            field,
            type: 'number',
            data: trendData,
            average: average.toFixed(2),
            min,
            max,
            totalResponses: fieldResponses.length,
            responseRate: (fieldResponses.length / responses.length) * 100
          };
        }
        
        case 'date': {
          const dateValues = fieldResponses
            .map(val => new Date(val))
            .filter(date => !isNaN(date.getTime()))
            .sort((a, b) => a.getTime() - b.getTime());
          
          if (dateValues.length === 0) return null;
          
          // Create trend data showing frequency of each date
          const dateCounts: Record<string, number> = {};
          dateValues.forEach(date => {
            const dateStr = date.toLocaleDateString();
            dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
          });
          
          const trendData = Object.entries(dateCounts)
            .map(([date, count]) => ({ date, value: count }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          
          return {
            field,
            type: 'date',
            data: trendData,
            totalResponses: fieldResponses.length,
            responseRate: (fieldResponses.length / responses.length) * 100,
            earliest: dateValues[0].toLocaleDateString(),
            latest: dateValues[dateValues.length - 1].toLocaleDateString()
          };
        }
        
        case 'text':
        case 'textarea':
        case 'email': {
          return null; // Don't show analytics for text-based fields
        }
        
        default:
          return null; // Don't return analytics for unsupported field types
      }
    }).filter(Boolean); // Remove null entries

    // Enhanced Response timeline with time filtering
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const filteredResponses = responses.filter(response => {
      const responseDate = new Date(response.submitted_at);
      switch (timeFilter) {
        case 'week':
          return responseDate >= weekAgo;
        case 'month':
          return responseDate >= monthAgo;
        default:
          return true;
      }
    });

    // Create a comprehensive timeline with daily granularity
    const timelineData: Record<string, number> = {};
    
    // Initialize with zeros for the selected time range
    const startDate = timeFilter === 'week' ? weekAgo : timeFilter === 'month' ? monthAgo : new Date(Math.min(...responses.map(r => new Date(r.submitted_at).getTime())));
    const endDate = now;
    
    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dateStr = date.toLocaleDateString();
      timelineData[dateStr] = 0;
    }
    
    // Fill with actual response counts
    filteredResponses.forEach(response => {
      const date = new Date(response.submitted_at).toLocaleDateString();
      timelineData[date] = (timelineData[date] || 0) + 1;
    });

    const timeline = Object.entries(timelineData)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .map(([date, count]) => ({ date, responses: count }));

    return {
      fieldAnalytics,
      timeline,
      totalResponses: responses.length,
      filteredResponses: filteredResponses.length,
      completionRate: (responses.length / responses.length) * 100
    };
  }, [form, responses, timeFilter]);

  if (!analytics) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No Data to Analyze</h3>
          <p className="text-slate-600">Collect some responses to see analytics here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Response Timeline - Full Width */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Response Trend</h3>
            <p className="text-sm text-slate-600">Track responses over time</p>
          </div>
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setTimeFilter('week')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                timeFilter === 'week'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Past Week
            </button>
            <button
              onClick={() => setTimeFilter('month')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                timeFilter === 'month'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Past Month
            </button>
            <button
              onClick={() => setTimeFilter('all')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
                timeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Time
            </button>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                stroke="#64748B" 
                fontSize={12}
                tick={{ fontSize: 12 }}
              />
              <YAxis 
                stroke="#64748B" 
                fontSize={12}
                tick={{ fontSize: 12 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #E2E8F0', 
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                labelStyle={{ color: '#1E293B' }}
              />
              <Line 
                type="monotone" 
                dataKey="responses" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-slate-600">
            {analytics.filteredResponses} responses in {timeFilter === 'all' ? 'total' : `the past ${timeFilter}`}
          </p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Completion Rate</p>
              <p className="text-3xl font-bold text-slate-900">{analytics.completionRate.toFixed(0)}%</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Average per Day</p>
              <p className="text-3xl font-bold text-slate-900">
                {(analytics.totalResponses / Math.max(analytics.timeline.length, 1)).toFixed(1)}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium mb-1">Response Trend</p>
              <p className="text-3xl font-bold text-slate-900">
                {analytics.timeline.length > 1 ? 
                  (analytics.timeline[analytics.timeline.length - 1].responses > analytics.timeline[0].responses ? 'Increasing' : 'Decreasing') 
                  : 'Stable'
                }
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Field Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {analytics.fieldAnalytics.map((fieldAnalytic: any, index: number) => (
          <div key={fieldAnalytic.field.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="text-lg font-semibold text-slate-900">{fieldAnalytic.field.label}</h4>
                <p className="text-sm text-slate-600">
                  {fieldAnalytic.totalResponses} responses ({fieldAnalytic.responseRate.toFixed(1)}% response rate)
                </p>
              </div>
              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-lg font-medium">
                {fieldAnalytic.field.type}
              </span>
            </div>

            {fieldAnalytic.type === 'categorical' && fieldAnalytic.data.length > 0 && (
              <div className="h-64">
                {fieldAnalytic.data.length <= 6 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={fieldAnalytic.data}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                      >
                        {fieldAnalytic.data.map((entry: any, i: number) => (
                          <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={fieldAnalytic.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            )}

            {fieldAnalytic.type === 'rating' && fieldAnalytic.data.length > 0 && (
              <div>
                <div className="mb-4">
                  <p className="text-2xl font-bold text-slate-900">⭐ {fieldAnalytic.average}</p>
                  <p className="text-sm text-slate-600">Average Rating</p>
                </div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={fieldAnalytic.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {fieldAnalytic.type === 'number' && fieldAnalytic.data.length > 0 && (
              <div>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-lg font-bold text-slate-900">{fieldAnalytic.average}</p>
                    <p className="text-xs text-slate-600">Average</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-slate-900">{fieldAnalytic.min}</p>
                    <p className="text-xs text-slate-600">Minimum</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-slate-900">{fieldAnalytic.max}</p>
                    <p className="text-xs text-slate-600">Maximum</p>
                  </div>
                </div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fieldAnalytic.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ fill: '#10B981', strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {fieldAnalytic.type === 'date' && fieldAnalytic.data.length > 0 && (
              <div>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-900">{fieldAnalytic.earliest}</p>
                    <p className="text-xs text-slate-600">Earliest Date</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-900">{fieldAnalytic.latest}</p>
                    <p className="text-xs text-slate-600">Latest Date</p>
                  </div>
                </div>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fieldAnalytic.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="date" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#8B5CF6" 
                        strokeWidth={2}
                        dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
