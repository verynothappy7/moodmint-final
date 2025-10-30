import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api, type MoodData } from '../lib/api';

interface MoodHistory {
  time: string;
  compound: number;
  positive: number;
  negative: number;
}

export function Analytics() {
  const [moodHistory, setMoodHistory] = useState<MoodHistory[]>([]);
  const [stats, setStats] = useState({
    avgCompound: 0,
    totalPositive: 0,
    totalNegative: 0,
    moodSwings: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.getMood();
        updateHistory(data);
      } catch (error) {
        console.error('Error fetching mood data:', error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const updateHistory = (newData: MoodData) => {
    const now = new Date();
    const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    setMoodHistory((prev) => {
      const updated = [
        ...prev,
        {
          time: timeStr,
          compound: newData.compound,
          positive: newData.positive,
          negative: newData.negative,
        },
      ].slice(-20);

      const avgCompound = updated.reduce((sum, item) => sum + item.compound, 0) / updated.length;
      const totalPositive = updated.filter((item) => item.compound > 0.3).length;
      const totalNegative = updated.filter((item) => item.compound < -0.3).length;

      let swings = 0;
      for (let i = 1; i < updated.length; i++) {
        if (Math.abs(updated[i].compound - updated[i - 1].compound) > 0.5) {
          swings++;
        }
      }

      setStats({
        avgCompound,
        totalPositive,
        totalNegative,
        moodSwings: swings,
      });

      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Avg Mood</span>
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {stats.avgCompound.toFixed(3)}
          </div>
          <div className={`text-sm ${stats.avgCompound > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {stats.avgCompound > 0 ? 'Positive' : 'Negative'}
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Positive Moments</span>
            <Users className="w-5 h-5 text-green-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalPositive}</div>
          <div className="text-sm text-gray-400">Last 20 samples</div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Negative Moments</span>
            <Activity className="w-5 h-5 text-red-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.totalNegative}</div>
          <div className="text-sm text-gray-400">Last 20 samples</div>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Mood Swings</span>
            <BarChart3 className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold text-white">{stats.moodSwings}</div>
          <div className="text-sm text-gray-400">Significant changes</div>
        </div>
      </div>

      <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6" />
          Mood Trends
        </h2>

        {moodHistory.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            Collecting mood data... Check back in a few seconds
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={moodHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="time"
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
                domain={[-1, 1]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#fff',
                }}
              />
              <Line
                type="monotone"
                dataKey="compound"
                stroke="#8B5CF6"
                strokeWidth={3}
                dot={{ fill: '#8B5CF6', r: 4 }}
                name="Compound"
              />
              <Line
                type="monotone"
                dataKey="positive"
                stroke="#10B981"
                strokeWidth={2}
                dot={false}
                name="Positive"
              />
              <Line
                type="monotone"
                dataKey="negative"
                stroke="#EF4444"
                strokeWidth={2}
                dot={false}
                name="Negative"
              />
            </LineChart>
          </ResponsiveContainer>
        )}

        <div className="flex items-center justify-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span className="text-sm text-gray-400">Compound Mood</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-400">Positive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-sm text-gray-400">Negative</span>
          </div>
        </div>
      </div>
    </div>
  );
}
