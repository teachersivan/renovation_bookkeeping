import React, { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Wallet, TrendingUp, AlertCircle, ShoppingCart, Hammer, Store } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const Dashboard = () => {
  const { expenses, budget, setBudget } = useExpenses();
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);

  const stats = useMemo(() => {
    const total = expenses.reduce((sum, item) => sum + item.amount, 0);
    const remaining = budget - total;
    const progress = budget > 0 ? (total / budget) * 100 : 0;
    
    // Category Breakdown
    const byCategory = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});
    
    const categoryData = Object.entries(byCategory).map(([name, value]) => ({
      name, value
    })).sort((a, b) => b.value - a.value);

    // Type Breakdown
    const byType = expenses.reduce((acc, item) => {
      acc[item.type] = (acc[item.type] || 0) + item.amount;
      return acc;
    }, {});

    // Daily Spending (Last 7 active days or grouped) - let's do all time grouped by day
    // Actually for a simple view, let's just do top 5 spending days
    const byDate = expenses.reduce((acc, item) => {
      acc[item.date] = (acc[item.date] || 0) + item.amount;
      return acc;
    }, {});
    
    const dateData = Object.entries(byDate)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    return { total, remaining, progress, categoryData, byType, dateData };
  }, [expenses, budget]);

  const handleSaveBudget = () => {
    setBudget(tempBudget);
    setIsEditingBudget(false);
  };

  return (
    <div className="space-y-6">
      {/* Budget Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-blue-100 text-sm font-medium mb-1">装修总预算</p>
            {isEditingBudget ? (
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  className="text-gray-900 px-2 py-1 rounded text-lg font-bold w-32"
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  autoFocus
                />
                <button onClick={handleSaveBudget} className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-sm">保存</button>
              </div>
            ) : (
              <div className="flex gap-2 items-baseline cursor-pointer group" onClick={() => { setTempBudget(budget); setIsEditingBudget(true); }}>
                <h2 className="text-3xl font-bold">¥{budget.toLocaleString()}</h2>
                <span className="opacity-0 group-hover:opacity-100 text-xs bg-white/20 px-2 py-0.5 rounded">点击修改</span>
              </div>
            )}
          </div>
          <div className="bg-white/20 p-2 rounded-lg">
            <Wallet size={24} />
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-blue-100">
            <span>已支出: ¥{stats.total.toLocaleString()}</span>
            <span>剩余: ¥{stats.remaining.toLocaleString()}</span>
          </div>
          <div className="w-full bg-black/20 rounded-full h-2.5">
            <div 
              className={`h-2.5 rounded-full transition-all duration-500 ${stats.progress > 100 ? 'bg-red-400' : 'bg-white'}`}
              style={{ width: `${Math.min(stats.progress, 100)}%` }}
            ></div>
          </div>
          {stats.progress > 100 && (
            <div className="flex items-center gap-1 text-red-200 text-xs mt-1">
              <AlertCircle size={12} />
              <span>已超支 {(stats.progress - 100).toFixed(1)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-orange-100 p-3 rounded-full text-orange-600">
            <ShoppingCart size={20} />
          </div>
          <div>
            <p className="text-sm text-gray-500">线上材料</p>
            <p className="text-lg font-bold text-gray-800">¥{(stats.byType['线上购买'] || 0).toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-full text-green-600">
            <Store size={20} />
          </div>
          <div>
            <p className="text-sm text-gray-500">线下材料</p>
            <p className="text-lg font-bold text-gray-800">¥{(stats.byType['线下购买'] || 0).toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-full text-purple-600">
            <Hammer size={20} />
          </div>
          <div>
            <p className="text-sm text-gray-500">人工费用</p>
            <p className="text-lg font-bold text-gray-800">¥{(stats.byType['人工费'] || 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-500" />
            分类支出统计
          </h3>
          <div className="h-64">
            {stats.categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `¥${value.toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                暂无数据，请先记一笔
              </div>
            )}
          </div>
        </div>

        {/* Date Trend Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">每日支出趋势</h3>
          <div className="h-64">
            {stats.dateData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dateData}>
                  <XAxis dataKey="date" tick={{fontSize: 12}} />
                  <YAxis tick={{fontSize: 12}} />
                  <Tooltip formatter={(value) => `¥${value.toLocaleString()}`} />
                  <Bar dataKey="amount" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                暂无数据
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
