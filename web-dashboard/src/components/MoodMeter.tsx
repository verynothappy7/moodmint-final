import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { api, type MoodData } from '../lib/api';

export function MoodMeter() {
  const [moodData, setMoodData] = useState<MoodData>({
    positive: 0,
    negative: 0,
    neutral: 0,
    compound: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMood = async () => {
      try {
        const data = await api.getMood();
        setMoodData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching mood:', error);
      }
    };

    fetchMood();
    const interval = setInterval(fetchMood, 2000);
    return () => clearInterval(interval);
  }, []);

  const getMoodColor = (compound: number) => {
    if (compound > 0.3) return 'bg-green-500';
    if (compound < -0.3) return 'bg-red-500';
    return 'bg-yellow-500';
  };

  const getMoodIcon = (compound: number) => {
    if (compound > 0.3) return <TrendingUp className="w-8 h-8" />;
    if (compound < -0.3) return <TrendingDown className="w-8 h-8" />;
    return <Minus className="w-8 h-8" />;
  };

  const getMoodLabel = (compound: number) => {
    if (compound > 0.3) return 'POSITIVE';
    if (compound < -0.3) return 'NEGATIVE';
    return 'NEUTRAL';
  };

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="h-32 bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-white">Chat Mood</h2>

      <div className="flex items-center justify-center mb-6">
        <div className={`${getMoodColor(moodData.compound)} text-white rounded-full p-6 shadow-lg`}>
          {getMoodIcon(moodData.compound)}
        </div>
      </div>

      <div className="text-center mb-6">
        <div className={`text-3xl font-bold ${
          moodData.compound > 0.3 ? 'text-green-400' :
          moodData.compound < -0.3 ? 'text-red-400' :
          'text-yellow-400'
        }`}>
          {getMoodLabel(moodData.compound)}
        </div>
        <div className="text-gray-400 text-sm mt-1">
          Compound: {moodData.compound.toFixed(3)}
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-green-400">Positive</span>
            <span className="text-white">{(moodData.positive * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div
              className="bg-green-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${moodData.positive * 100}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-yellow-400">Neutral</span>
            <span className="text-white">{(moodData.neutral * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div
              className="bg-yellow-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${moodData.neutral * 100}%` }}
            ></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-red-400">Negative</span>
            <span className="text-white">{(moodData.negative * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3">
            <div
              className="bg-red-500 h-3 rounded-full transition-all duration-300"
              style={{ width: `${moodData.negative * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
