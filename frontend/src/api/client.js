import axios from 'axios'

const client = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
})

export const addTransaction = (data) => client.post('/transactions', data)
export const getTransactions = () => client.get('/transactions')

export const addInventory = (data) => client.post('/inventory', data)
export const getInventory = () => client.get('/inventory')

export const getInsights = () => client.get('/insights')
export const getCategories = () => client.get('/insights/categories')

export default client
