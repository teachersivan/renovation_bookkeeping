import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const ExpenseContext = createContext();

export const useExpenses = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudgetState] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch expenses
      const { data: expensesData, error: expensesError } = await supabase
        .from('expenses')
        .select('*')
        .order('date', { ascending: false });

      if (expensesError) throw expensesError;

      // Fetch budget
      const { data: budgetData, error: budgetError } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'budget')
        .single();

      // Budget might not exist yet, that's fine
      if (budgetError && budgetError.code !== 'PGRST116') throw budgetError;

      setExpenses(expensesData || []);
      setBudgetState(budgetData?.value || 0);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (expense) => {
    try {
      const newExpense = { ...expense }; // Remove ID if it's there, let DB handle it? Or we can let DB generate ID.
      // If we want optimistic update, we need ID. But Supabase returns data.
      
      const { data, error } = await supabase
        .from('expenses')
        .insert([newExpense])
        .select()
        .single();

      if (error) throw error;

      setExpenses(prev => [data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error adding expense:', err);
      setError(err.message);
      throw err;
    }
  };

  const updateExpense = async (id, updatedExpense) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .update(updatedExpense)
        .eq('id', id);

      if (error) throw error;

      setExpenses(prev => prev.map(exp => exp.id === id ? { ...exp, ...updatedExpense } : exp));
    } catch (err) {
      console.error('Error updating expense:', err);
      setError(err.message);
      throw err;
    }
  };

  const deleteExpense = async (id) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setExpenses(prev => prev.filter(exp => exp.id !== id));
    } catch (err) {
      console.error('Error deleting expense:', err);
      setError(err.message);
      throw err;
    }
  };

  const setBudget = async (amount) => {
    try {
      const { error } = await supabase
        .from('settings')
        .upsert({ key: 'budget', value: amount });

      if (error) throw error;

      setBudgetState(parseFloat(amount));
    } catch (err) {
      console.error('Error setting budget:', err);
      setError(err.message);
      throw err;
    }
  };

  return (
    <ExpenseContext.Provider value={{
      expenses,
      budget,
      loading,
      error,
      addExpense,
      updateExpense,
      deleteExpense,
      setBudget,
      refreshData: fetchData
    }}>
      {children}
    </ExpenseContext.Provider>
  );
};
