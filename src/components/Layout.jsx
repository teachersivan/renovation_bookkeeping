import React, { useState } from 'react';
import { LayoutDashboard, List, Plus, Settings, Bot } from 'lucide-react';
import Dashboard from './Dashboard';
import ExpenseList from './ExpenseList';
import ExpenseForm from './ExpenseForm';
import AIAssistant from './AIAssistant';
import { useExpenses } from '../context/ExpenseContext';

const Layout = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showForm, setShowForm] = useState(false);
  const { budget, setBudget, loading, error } = useExpenses();
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget);

  const handleSaveBudget = () => {
    setBudget(tempBudget);
    setIsEditingBudget(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 mb-4 text-5xl">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">出错了</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            刷新页面
          </button>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'list':
        return <ExpenseList />;
      case 'ai':
        return <AIAssistant />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            🏠 装修记账助手
          </h1>
          <button 
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">记一笔</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 overflow-y-auto">
        {renderContent()}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-white border-t border-gray-200">
        <div className="max-w-5xl mx-auto flex justify-around">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-xs font-medium">概览</span>
          </button>
          <button 
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 ${activeTab === 'list' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <List size={20} />
            <span className="text-xs font-medium">明细</span>
          </button>
          <button 
            onClick={() => setActiveTab('ai')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 ${activeTab === 'ai' ? 'text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Bot size={20} />
            <span className="text-xs font-medium">AI助手</span>
          </button>
        </div>
      </nav>

      {/* Add Expense Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <ExpenseForm onClose={() => setShowForm(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
