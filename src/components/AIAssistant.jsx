import React, { useState, useEffect, useRef } from 'react';
import OpenAI from 'openai';
import { Send, Bot, User, Settings, Loader2 } from 'lucide-react';
import { useExpenses } from '../context/ExpenseContext';

const AIAssistant = () => {
  const { expenses, budget } = useExpenses();
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是你的装修助手。我可以帮你分析预算、建议材料或者回答装修相关的问题。请问有什么可以帮你的？' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    apiKey: localStorage.getItem('ai_api_key') || '',
    baseUrl: localStorage.getItem('ai_base_url') || 'https://api.openai.com/v1',
    model: localStorage.getItem('ai_model') || 'gpt-3.5-turbo'
  });
  const [showConfig, setShowConfig] = useState(!localStorage.getItem('ai_api_key'));
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSaveConfig = () => {
    localStorage.setItem('ai_api_key', config.apiKey);
    localStorage.setItem('ai_base_url', config.baseUrl);
    localStorage.setItem('ai_model', config.model);
    setShowConfig(false);
  };

  const generateSystemPrompt = () => {
    const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
    const remaining = budget - totalSpent;
    
    // Categorize expenses
    const categorySummary = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});

    const summaryStr = Object.entries(categorySummary)
      .map(([cat, amount]) => `${cat}: ${amount.toFixed(2)}元`)
      .join(', ');

    return `你是一个专业的装修理财顾问。用户正在进行家庭装修。
    
    当前财务状况:
    - 总预算: ${budget}元
    - 已支出: ${totalSpent.toFixed(2)}元
    - 剩余预算: ${remaining.toFixed(2)}元
    - 支出明细: ${summaryStr}
    
    请根据这些数据回答用户的问题。如果用户问到具体的支出建议，请根据剩余预算给出合理的建议。
    回答要简洁、专业、鼓励用户。`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    if (!config.apiKey) {
      setShowConfig(true);
      return;
    }

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const openai = new OpenAI({
        apiKey: config.apiKey,
        baseURL: config.baseUrl,
        dangerouslyAllowBrowser: true // Client-side usage
      });

      const completion = await openai.chat.completions.create({
        messages: [
          { role: 'system', content: generateSystemPrompt() },
          ...messages.slice(-5), // Keep last 5 messages for context
          userMessage
        ],
        model: config.model,
      });

      const aiResponse = completion.choices[0].message.content;
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      console.error('AI Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: `出错了: ${error.message}. 请检查配置。` }]);
      setShowConfig(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 relative">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot size={24} />
          <h2 className="font-bold">DeepSeek 装修顾问</h2>
        </div>
        <button 
          onClick={() => setShowConfig(!showConfig)}
          className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
        >
          <Settings size={20} />
        </button>
      </div>

      {/* Config Modal */}
      {showConfig && (
        <div className="absolute inset-0 bg-white/95 z-20 p-6 flex flex-col justify-center backdrop-blur-sm">
          <h3 className="text-xl font-bold mb-4 text-gray-800">配置 AI 模型</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
              <input
                type="password"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="sk-..."
                value={config.apiKey}
                onChange={e => setConfig({ ...config, apiKey: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Base URL (可选)</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="https://api.openai.com/v1"
                value={config.baseUrl}
                onChange={e => setConfig({ ...config, baseUrl: e.target.value })}
              />
              <p className="text-xs text-gray-500 mt-1">支持 OpenAI, DeepSeek, Moonshot 等兼容接口</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">模型名称</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="gpt-3.5-turbo"
                value={config.model}
                onChange={e => setConfig({ ...config, model: e.target.value })}
              />
            </div>
            <button
              onClick={handleSaveConfig}
              className="w-full bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700"
            >
              保存配置
            </button>
            <button
              onClick={() => setShowConfig(false)}
              className="w-full text-gray-500 py-2 text-sm hover:text-gray-700"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-purple-600'}`}>
                {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-white" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 shadow-sm rounded-tl-none border border-gray-200'
              }`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-2 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-200 flex items-center">
                <Loader2 size={16} className="animate-spin text-purple-600" />
                <span className="ml-2 text-sm text-gray-500">思考中...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-100">
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 px-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="问问 AI 怎么省钱..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
