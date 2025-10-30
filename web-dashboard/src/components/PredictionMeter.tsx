import { useEffect, useState } from 'react';
import { Trophy, Users, Clock } from 'lucide-react';
import { api, type BoosterData } from '../lib/api';

export function PredictionMeter() {
  const [boosterData, setBoosterData] = useState<BoosterData>({
    option1: { name: 'Option 1', percentage: 50, votes: 0 },
    option2: { name: 'Option 2', percentage: 50, votes: 0 },
    active: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBooster = async () => {
      try {
        const data = await api.getBooster();
        setBoosterData(data);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching booster:', error);
      }
    };

    fetchBooster();
    const interval = setInterval(fetchBooster, 2000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-700 rounded w-1/2 mb-4"></div>
        <div className="h-48 bg-gray-700 rounded"></div>
      </div>
    );
  }

  if (!boosterData.active) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-white flex items-center gap-2">
          <Trophy className="w-6 h-6" />
          Prediction Meter
        </h2>
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg">No active prediction</div>
          <div className="text-gray-500 text-sm mt-2">Start a prediction to see results here</div>
        </div>
      </div>
    );
  }

  const totalVotes = boosterData.option1.votes + boosterData.option2.votes;

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-2">
        <Trophy className="w-6 h-6 text-purple-400" />
        Prediction Meter
      </h2>

      {boosterData.time_remaining !== undefined && (
        <div className="flex items-center justify-center gap-2 mb-4 text-gray-300">
          <Clock className="w-4 h-4" />
          <span className="text-sm">
            Time remaining: {Math.floor(boosterData.time_remaining / 60)}:
            {String(boosterData.time_remaining % 60).padStart(2, '0')}
          </span>
        </div>
      )}

      <div className="mb-6">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-white font-semibold">{boosterData.option1.name}</span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-400">
              {boosterData.option1.percentage.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-400 flex items-center gap-1">
              <Users className="w-3 h-3" />
              {boosterData.option1.votes} votes
            </div>
          </div>
        </div>
      </div>

      <div className="relative h-12 bg-gray-700 rounded-lg overflow-hidden mb-6">
        <div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-500 flex items-center justify-start px-4"
          style={{ width: `${boosterData.option1.percentage}%` }}
        >
          {boosterData.option1.percentage > 20 && (
            <span className="text-white font-bold text-sm">
              {boosterData.option1.percentage.toFixed(0)}%
            </span>
          )}
        </div>
        <div
          className="absolute right-0 top-0 h-full bg-gradient-to-l from-red-600 to-red-400 transition-all duration-500 flex items-center justify-end px-4"
          style={{ width: `${boosterData.option2.percentage}%` }}
        >
          {boosterData.option2.percentage > 20 && (
            <span className="text-white font-bold text-sm">
              {boosterData.option2.percentage.toFixed(0)}%
            </span>
          )}
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1 h-full bg-gray-900"></div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-white font-semibold">{boosterData.option2.name}</span>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-red-400">
              {boosterData.option2.percentage.toFixed(1)}%
            </div>
            <div className="text-xs text-gray-400 flex items-center gap-1">
              <Users className="w-3 h-3" />
              {boosterData.option2.votes} votes
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-gray-400 text-sm border-t border-gray-700 pt-4">
        <div className="flex items-center justify-center gap-2">
          <Users className="w-4 h-4" />
          <span>Total Votes: {totalVotes}</span>
        </div>
      </div>
    </div>
  );
}
