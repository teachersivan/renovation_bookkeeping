import { ExpenseProvider } from './context/ExpenseContext'
import Layout from './components/Layout'

function App() {
  return (
    <ExpenseProvider>
      <Layout />
    </ExpenseProvider>
  )
}

export default App
