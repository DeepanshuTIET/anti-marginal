import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, Settings, AlertCircle, Zap, Target, Award, BarChart3, Plus, Trash2, Upload } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, ComposedChart, Area } from 'recharts';
import './App.css';

interface Trade {
  id: number;
  pnl: number;
  multiplier: number;
  positionSize: number;
  profit: number;
  capital: number;
  consecutiveWins?: number;
  isWin: boolean;
}

interface ChartDataPoint {
  trade: number;
  nonOptimizedCapital: number;
  optimizedCapital: number;
  nonOptimizedProfit: number;
  optimizedProfit: number;
  pnl: number;
  optimizedMultiplier: number;
}

interface ComparisonDataPoint {
  strategy: string;
  finalCapital: number;
  profit: number;
}

interface OptimizationResult {
  winMultiplier: number;
  maxMultiplier: number;
  lossReduction: number;
  profitLock: number;
  winBonus: number;
  finalCapital: number;
  totalProfit: number;
  trades: Trade[];
}

interface TradeResult {
  trades: Trade[];
  finalCapital: number;
  totalProfit: number;
}

export default function AntiMartingaleCalculator() {
  const [startingCapital, setStartingCapital] = useState(10000);
  const [baseUnit, setBaseUnit] = useState(100);
  const [winMultiplier, setWinMultiplier] = useState(1.5);
  const [maxMultiplier, setMaxMultiplier] = useState(5);
  const [lossReduction, setLossReduction] = useState(1);
  const [profitLockPercent, setProfitLockPercent] = useState(0);
  const [consecutiveWinBonus, setConsecutiveWinBonus] = useState(0);
  const [optimizedTrades, setOptimizedTrades] = useState<Trade[]>([]);
  const [nonOptimizedTrades, setNonOptimizedTrades] = useState<Trade[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [comparisonData, setComparisonData] = useState<ComparisonDataPoint[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [optimizationResults, setOptimizationResults] = useState<OptimizationResult[]>([]);
  const [bestConfig, setBestConfig] = useState<OptimizationResult | null>(null);
  const [userPnL, setUserPnL] = useState('');
  const [pnlArray, setPnlArray] = useState<number[]>([]);
  const [showPnLInput, setShowPnLInput] = useState(false);
  const [showAllTrades, setShowAllTrades] = useState(false);

  const defaultPnL = [-20, 20, 20, -20, 20, 20, 20, -20, 20, 20, 20, -20, 20, 20, 20, -20, -20, -20, 20, 20, -20, -20, 20, -20, -20, -20, -20, 20, 20, 20, 20, 20, -20, -20, 20, -20, 20, 20, 20, 20, 20, -20, -20, 20, -20, -20, -20, -20, 20, -20, -20, 20, -20, 20, 20, -20, -20, -20, 20, -20, 20, 20, -20, 20, 20, 20, 20, -20, -20, -20, 20, -20, 20, -20, 20, -20, -20, -20, 20, -20, -20, -20, 20, -20, -20, -20, -20, -20, 20, 20, 20, 20, -20, 20, 20, 20, -20, -20, 20, 20];

  useEffect(() => {
    setPnlArray(defaultPnL);
    const nonOpt = calculateFlatBetting(defaultPnL);
    setNonOptimizedTrades(nonOpt.trades);
    
    const opt = calculateTrades(defaultPnL, winMultiplier, maxMultiplier, lossReduction, profitLockPercent, consecutiveWinBonus);
    setOptimizedTrades(opt.trades);
    
    updateChartData(nonOpt.trades, opt.trades);
  }, []);

  const calculateFlatBetting = (pnlArr: number[]): TradeResult => {
    let capital = startingCapital;
    const tradeResults: Trade[] = [];

    pnlArr.forEach((pnl: number, index: number) => {
      const positionSize = baseUnit;
      const isWin = pnl > 0;
      const profit = isWin ? positionSize : -positionSize;
      
      capital += profit;
      
      tradeResults.push({
        id: index + 1,
        pnl,
        multiplier: 1,
        positionSize,
        profit,
        capital,
        isWin
      });
    });

    return {
      trades: tradeResults,
      finalCapital: capital,
      totalProfit: capital - startingCapital
    };
  };

  const calculateTrades = (pnlArr: number[], wMult: number, maxMult: number, lossRed: number, profitLock: number, winBonus: number): TradeResult => {
    let capital = startingCapital;
    let multiplier = 1;
    let consecutiveWins = 0;
    const tradeResults: Trade[] = [];

    pnlArr.forEach((pnl: number, index: number) => {
      const positionSize = baseUnit * multiplier;
      const isWin = pnl > 0;
      const profit = isWin ? positionSize : -positionSize;
      
      capital += profit;

      tradeResults.push({
        id: index + 1,
        pnl,
        multiplier,
        positionSize,
        profit,
        capital,
        consecutiveWins,
        isWin
      });

      if (isWin) {
        consecutiveWins++;
        let bonusMultiplier = 1;
        if (winBonus > 0 && consecutiveWins >= 3) {
          bonusMultiplier = 1 + (winBonus / 100);
        }
        multiplier = Math.min(multiplier * wMult * bonusMultiplier, maxMult);
      } else {
        consecutiveWins = 0;
        multiplier = lossRed;
      }
    });

    return {
      trades: tradeResults,
      finalCapital: capital,
      totalProfit: capital - startingCapital
    };
  };

  const updateChartData = (nonOptTrades: Trade[], optTrades: Trade[]) => {
    const data: ChartDataPoint[] = nonOptTrades.map((nonOpt: Trade, index: number) => {
      const opt = optTrades[index] || nonOpt;
      return {
        trade: index + 1,
        nonOptimizedCapital: nonOpt.capital,
        optimizedCapital: opt.capital,
        nonOptimizedProfit: nonOpt.profit,
        optimizedProfit: opt.profit,
        pnl: nonOpt.pnl,
        optimizedMultiplier: opt.multiplier
      };
    });
    setChartData(data);

    const comparison: ComparisonDataPoint[] = [
      {
        strategy: 'Non-Optimized',
        finalCapital: nonOptTrades[nonOptTrades.length - 1].capital,
        profit: nonOptTrades[nonOptTrades.length - 1].capital - startingCapital
      },
      {
        strategy: 'Optimized',
        finalCapital: optTrades[optTrades.length - 1].capital,
        profit: optTrades[optTrades.length - 1].capital - startingCapital
      }
    ];
    setComparisonData(comparison);
  };

  const runOptimization = async () => {
    setIsOptimizing(true);
    setOptimizationProgress(0);
    const results: OptimizationResult[] = [];
    let bestProfit = -Infinity;
    let best: OptimizationResult | null = null;

    const winMultipliers = [1.3, 1.5, 1.7, 2.0, 2.5];
    const maxMultipliers = [3, 5, 7, 10, 15];
    const lossReductions = [0.5, 0.7, 1.0];
    const profitLocks = [0, 20, 40];
    const winBonuses = [0, 10, 20];

    const totalTests = winMultipliers.length * maxMultipliers.length * lossReductions.length * profitLocks.length * winBonuses.length;
    let completed = 0;

    for (const wm of winMultipliers) {
      for (const mm of maxMultipliers) {
        for (const lr of lossReductions) {
          for (const pl of profitLocks) {
            for (const wb of winBonuses) {
              if (wm >= mm) continue;
              
              const result = calculateTrades(pnlArray, wm, mm, lr, pl, wb);
              
              results.push({
                winMultiplier: wm,
                maxMultiplier: mm,
                lossReduction: lr,
                profitLock: pl,
                winBonus: wb,
                finalCapital: result.finalCapital,
                totalProfit: result.totalProfit,
                trades: result.trades
              });

              if (result.totalProfit > bestProfit) {
                bestProfit = result.totalProfit;
                best = {
                  winMultiplier: wm,
                  maxMultiplier: mm,
                  lossReduction: lr,
                  profitLock: pl,
                  winBonus: wb,
                  finalCapital: result.finalCapital,
                  totalProfit: result.totalProfit,
                  trades: result.trades
                };
              }

              completed++;
              setOptimizationProgress(Math.round((completed / totalTests) * 100));
              
              if (completed % 10 === 0) {
                await new Promise(resolve => setTimeout(resolve, 0));
              }
            }
          }
        }
      }
    }

    results.sort((a, b) => b.totalProfit - a.totalProfit);
    
    setOptimizationResults(results.slice(0, 20));
    setBestConfig(best);
    setIsOptimizing(false);
    setOptimizationProgress(100);

    if (best) {
      setWinMultiplier(best.winMultiplier);
      setMaxMultiplier(best.maxMultiplier);
      setLossReduction(best.lossReduction);
      setProfitLockPercent(best.profitLock);
      setConsecutiveWinBonus(best.winBonus);
      setOptimizedTrades(best.trades);
      updateChartData(nonOptimizedTrades, best.trades);
    }
  };

  const applyConfig = (config: OptimizationResult) => {
    setWinMultiplier(config.winMultiplier);
    setMaxMultiplier(config.maxMultiplier);
    setLossReduction(config.lossReduction);
    setProfitLockPercent(config.profitLock);
    setConsecutiveWinBonus(config.winBonus);
    
    const opt = calculateTrades(pnlArray, config.winMultiplier, config.maxMultiplier, config.lossReduction, config.profitLock, config.winBonus);
    setOptimizedTrades(opt.trades);
    updateChartData(nonOptimizedTrades, opt.trades);
  };

  const recalculate = () => {
    const nonOpt = calculateFlatBetting(pnlArray);
    setNonOptimizedTrades(nonOpt.trades);
    
    const opt = calculateTrades(pnlArray, winMultiplier, maxMultiplier, lossReduction, profitLockPercent, consecutiveWinBonus);
    setOptimizedTrades(opt.trades);
    updateChartData(nonOpt.trades, opt.trades);
  };

  const parsePnLInput = (input: string): number[] => {
    const cleaned = input.replace(/[^\d\s,.\-+]/g, '');
    const values = cleaned.split(/[\s,\n]+/).filter((v: string) => v.trim());
    return values.map((v: string) => parseFloat(v.trim())).filter((v: number) => !isNaN(v));
  };

  const handlePnLSubmit = () => {
    const parsed = parsePnLInput(userPnL);
    if (parsed.length > 0) {
      setPnlArray(parsed);
      
      const nonOpt = calculateFlatBetting(parsed);
      setNonOptimizedTrades(nonOpt.trades);
      
      const opt = calculateTrades(parsed, winMultiplier, maxMultiplier, lossReduction, profitLockPercent, consecutiveWinBonus);
      setOptimizedTrades(opt.trades);
      
      updateChartData(nonOpt.trades, opt.trades);
      setShowPnLInput(false);
      
      setOptimizationResults([]);
      setBestConfig(null);
    }
  };

  const loadDefaultData = () => {
    setPnlArray(defaultPnL);
    setUserPnL('');
    
    const nonOpt = calculateFlatBetting(defaultPnL);
    setNonOptimizedTrades(nonOpt.trades);
    
    const opt = calculateTrades(defaultPnL, winMultiplier, maxMultiplier, lossReduction, profitLockPercent, consecutiveWinBonus);
    setOptimizedTrades(opt.trades);
    updateChartData(nonOpt.trades, opt.trades);
  };

  const nonOptStats = {
    finalCapital: nonOptimizedTrades.length > 0 ? nonOptimizedTrades[nonOptimizedTrades.length - 1].capital : startingCapital,
    totalProfit: nonOptimizedTrades.length > 0 ? nonOptimizedTrades[nonOptimizedTrades.length - 1].capital - startingCapital : 0,
    wins: nonOptimizedTrades.filter(t => t.isWin).length,
    losses: nonOptimizedTrades.filter(t => !t.isWin).length
  };

  const optStats = {
    finalCapital: optimizedTrades.length > 0 ? optimizedTrades[optimizedTrades.length - 1].capital : startingCapital,
    totalProfit: optimizedTrades.length > 0 ? optimizedTrades[optimizedTrades.length - 1].capital - startingCapital : 0,
    wins: optimizedTrades.filter(t => t.isWin).length,
    losses: optimizedTrades.filter(t => !t.isWin).length
  };

  const improvement = optStats.totalProfit - nonOptStats.totalProfit;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
            <BarChart3 className="text-yellow-400" size={40} />
            Anti-Martingale Strategy Optimizer
          </h1>
          <p className="text-slate-300">Enter your P&L data and find the optimal trading strategy</p>
        </div>

        <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 border-2 border-blue-500 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Upload className="text-blue-400" />
              Your Trading Data ({pnlArray.length} trades loaded)
            </h2>
            <button
              onClick={() => setShowPnLInput(!showPnLInput)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded flex items-center gap-2"
            >
              {showPnLInput ? <Trash2 size={16} /> : <Plus size={16} />}
              {showPnLInput ? 'Cancel' : 'Enter Your Data'}
            </button>
          </div>

          {showPnLInput && (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-300 block mb-2">
                  Enter your P&L values (comma-separated, space-separated, or one per line):
                </label>
                <textarea
                  value={userPnL}
                  onChange={(e) => setUserPnL(e.target.value)}
                  placeholder="Example: -20, 20, 20, -20, 20"
                  className="w-full bg-slate-700 border border-slate-600 rounded px-4 py-3 text-white h-32"
                />
                <div className="text-xs text-slate-400 mt-2">
                  💡 Tip: Use positive numbers for wins (+20, +50) and negative for losses (-20, -30)
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handlePnLSubmit}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded"
                >
                  Load & Analyze Data
                </button>
                <button
                  onClick={loadDefaultData}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-4 rounded"
                >
                  Load Demo Data
                </button>
              </div>
            </div>
          )}

          {!showPnLInput && (
            <div className="text-slate-300">
              <div className="text-sm">First 10 trades: {pnlArray.slice(0, 10).join(', ')}...</div>
              <div className="text-xs text-slate-400 mt-1">
                Click "Enter Your Data" to load your own P&L values
              </div>
            </div>
          )}
        </div>

        {bestConfig && (
          <div className="mb-6 bg-gradient-to-r from-green-900/50 to-emerald-900/50 border-2 border-green-500 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <Award className="text-yellow-400 flex-shrink-0" size={32} />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-green-300 mb-2">🏆 OPTIMAL STRATEGY FOUND!</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <div className="text-slate-300">Win Multiplier</div>
                    <div className="text-xl font-bold text-white">{bestConfig.winMultiplier}x</div>
                  </div>
                  <div>
                    <div className="text-slate-300">Max Multiplier</div>
                    <div className="text-xl font-bold text-white">{bestConfig.maxMultiplier}x</div>
                  </div>
                  <div>
                    <div className="text-slate-300">Loss Reduction</div>
                    <div className="text-xl font-bold text-white">{bestConfig.lossReduction}x</div>
                  </div>
                  <div>
                    <div className="text-slate-300">Profit Lock</div>
                    <div className="text-xl font-bold text-white">{bestConfig.profitLock}%</div>
                  </div>
                  <div>
                    <div className="text-slate-300">Win Bonus</div>
                    <div className="text-xl font-bold text-white">{bestConfig.winBonus}%</div>
                  </div>
                </div>
                <div className="mt-4 text-2xl font-bold text-green-400">
                  Maximum Profit: ₹{bestConfig.totalProfit.toFixed(0)}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-red-900/30 border-2 border-red-500 rounded-lg p-6">
            <h3 className="text-red-300 font-bold mb-2 flex items-center gap-2">
              <TrendingDown size={20} />
              Non-Optimized (Flat)
            </h3>
            <div className="text-3xl font-bold text-red-400">₹{nonOptStats.finalCapital.toFixed(0)}</div>
            <div className={`text-lg mt-2 ${nonOptStats.totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {nonOptStats.totalProfit >= 0 ? '+' : ''}₹{nonOptStats.totalProfit.toFixed(0)}
            </div>
          </div>

          <div className="bg-green-900/30 border-2 border-green-500 rounded-lg p-6">
            <h3 className="text-green-300 font-bold mb-2 flex items-center gap-2">
              <TrendingUp size={20} />
              Optimized Strategy
            </h3>
            <div className="text-3xl font-bold text-green-400">₹{optStats.finalCapital.toFixed(0)}</div>
            <div className={`text-lg mt-2 ${optStats.totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {optStats.totalProfit >= 0 ? '+' : ''}₹{optStats.totalProfit.toFixed(0)}
            </div>
          </div>

          <div className="bg-yellow-900/30 border-2 border-yellow-500 rounded-lg p-6">
            <h3 className="text-yellow-300 font-bold mb-2 flex items-center gap-2">
              <Award size={20} />
              Improvement
            </h3>
            <div className="text-3xl font-bold text-yellow-400">
              {improvement >= 0 ? '+' : ''}₹{improvement.toFixed(0)}
            </div>
            <div className="text-lg mt-2 text-yellow-300">
              {improvement >= 0 ? 'Profit Boost!' : 'Needs Tuning'}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/80 backdrop-blur rounded-lg p-6 border border-slate-700 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="text-blue-400" />
            Capital Growth: Optimized vs Non-Optimized
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis 
                dataKey="trade" 
                stroke="#94a3b8"
                label={{ value: 'Trade Number', position: 'insideBottom', offset: -5, fill: '#94a3b8' }}
              />
              <YAxis 
                stroke="#94a3b8"
                label={{ value: 'Capital (₹)', angle: -90, position: 'insideLeft', fill: '#94a3b8' }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', borderRadius: '8px' }}
                labelStyle={{ color: '#e2e8f0' }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="nonOptimizedCapital" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="Non-Optimized"
                dot={false}
              />
              <Line 
                type="monotone" 
                dataKey="optimizedCapital" 
                stroke="#22c55e" 
                strokeWidth={3}
                name="Optimized"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-slate-800/80 backdrop-blur rounded-lg p-6 border border-slate-700 mb-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Settings size={24} className="text-blue-400" />
                Strategy Parameters
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-400 block mb-2">
                    Win Multiplier: <span className="text-yellow-400 font-bold">{winMultiplier}x</span>
                  </label>
                  <input
                    type="range"
                    min="1.1"
                    max="3"
                    step="0.1"
                    value={winMultiplier}
                    onChange={(e) => setWinMultiplier(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 block mb-2">
                    Max Multiplier: <span className="text-yellow-400 font-bold">{maxMultiplier}x</span>
                  </label>
                  <input
                    type="range"
                    min="2"
                    max="20"
                    step="0.5"
                    value={maxMultiplier}
                    onChange={(e) => setMaxMultiplier(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 block mb-2">
                    Loss Reduction: <span className="text-yellow-400 font-bold">{lossReduction}x</span>
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="1"
                    step="0.1"
                    value={lossReduction}
                    onChange={(e) => setLossReduction(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 block mb-2">
                    Profit Lock: <span className="text-yellow-400 font-bold">{profitLockPercent}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={profitLockPercent}
                    onChange={(e) => setProfitLockPercent(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm text-slate-400 block mb-2">
                    Win Bonus: <span className="text-yellow-400 font-bold">{consecutiveWinBonus}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="5"
                    value={consecutiveWinBonus}
                    onChange={(e) => setConsecutiveWinBonus(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              <button
                onClick={recalculate}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded flex items-center justify-center gap-2"
              >
                <RefreshCw size={20} />
                Update Charts
              </button>

              <button
                onClick={runOptimization}
                disabled={isOptimizing || pnlArray.length === 0}
                className={`w-full mt-4 ${isOptimizing ? 'bg-gray-600' : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'} text-white font-bold py-4 px-4 rounded flex flex-col items-center justify-center gap-2`}
              >
                {isOptimizing ? (
                  <>
                    <div className="flex items-center gap-2">
                      <RefreshCw size={24} className="animate-spin" />
                      <span>Optimizing... {optimizationProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${optimizationProgress}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <Target size={24} />
                      <span className="text-lg">Find Best Strategy</span>
                    </div>
                    <span className="text-xs text-green-200">⚡ Fast optimization (2-3 seconds)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            {optimizationResults.length > 0 && (
              <div className="bg-slate-800/80 backdrop-blur rounded-lg p-6 border border-slate-700">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Award className="text-yellow-400" />
                  Top 10 Best Configurations
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-700">
                      <tr>
                        <th className="px-3 py-2 text-left">Rank</th>
                        <th className="px-3 py-2 text-left">Win M.</th>
                        <th className="px-3 py-2 text-left">Max M.</th>
                        <th className="px-3 py-2 text-left">Loss R.</th>
                        <th className="px-3 py-2 text-left">Profit</th>
                        <th className="px-3 py-2 text-left">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {optimizationResults.slice(0, 10).map((result, index) => (
                        <tr key={index} className={`border-b border-slate-700 hover:bg-slate-700/50 ${index === 0 ? 'bg-green-900/20' : ''}`}>
                          <td className="px-3 py-2 font-bold">{index === 0 ? '🏆' : index + 1}</td>
                          <td className="px-3 py-2">{result.winMultiplier}x</td>
                          <td className="px-3 py-2">{result.maxMultiplier}x</td>
                          <td className="px-3 py-2">{result.lossReduction}x</td>
                          <td className="px-3 py-2 font-bold text-green-400">+₹{result.totalProfit.toFixed(0)}</td>
                          <td className="px-3 py-2">
                            <button
                              onClick={() => applyConfig(result)}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded"
                            >
                              Apply
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="bg-slate-800/80 backdrop-blur rounded-lg p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Trade-by-Trade Comparison</h2>
                <button
                  onClick={() => setShowAllTrades(!showAllTrades)}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded text-sm"
                >
                  {showAllTrades ? `Show Last 20` : `Show All ${chartData.length} Trades`}
                </button>
              </div>
              <div className="overflow-x-auto" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <table className="w-full text-xs">
                  <thead className="bg-slate-700 sticky top-0">
                    <tr>
                      <th className="px-2 py-2 text-left">#</th>
                      <th className="px-2 py-2 text-left">P&L</th>
                      <th className="px-2 py-2 text-center" colSpan={2}>Non-Optimized</th>
                      <th className="px-2 py-2 text-center" colSpan={3}>Optimized</th>
                    </tr>
                    <tr className="bg-slate-600">
                      <th className="px-2 py-1"></th>
                      <th className="px-2 py-1"></th>
                      <th className="px-2 py-1 text-left text-red-300">Profit</th>
                      <th className="px-2 py-1 text-left text-red-300">Capital</th>
                      <th className="px-2 py-1 text-left text-green-300">Mult</th>
                      <th className="px-2 py-1 text-left text-green-300">Profit</th>
                      <th className="px-2 py-1 text-left text-green-300">Capital</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(showAllTrades ? chartData.slice().reverse() : chartData.slice().reverse().slice(0, 20)).map((row) => (
                      <tr key={row.trade} className="border-b border-slate-700 hover:bg-slate-700/50">
                        <td className="px-2 py-2">{row.trade}</td>
                        <td className={`px-2 py-2 font-semibold ${row.pnl > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {row.pnl > 0 ? '+' : ''}{row.pnl}
                        </td>
                        <td className={`px-2 py-2 ${row.nonOptimizedProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {row.nonOptimizedProfit >= 0 ? '+' : ''}₹{row.nonOptimizedProfit.toFixed(0)}
                        </td>
                        <td className="px-2 py-2">₹{row.nonOptimizedCapital.toFixed(0)}</td>
                        <td className="px-2 py-2 text-yellow-400">{row.optimizedMultiplier.toFixed(2)}x</td>
                        <td className={`px-2 py-2 font-semibold ${row.optimizedProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {row.optimizedProfit >= 0 ? '+' : ''}₹{row.optimizedProfit.toFixed(0)}
                        </td>
                        <td className="px-2 py-2 font-semibold">₹{row.optimizedCapital.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

