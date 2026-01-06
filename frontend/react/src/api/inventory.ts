import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3001' });

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
}

export const getItems = () => api.get<InventoryItem[]>('/inventory');
export const updateStock = (id: string, adjustment: number) => 
  api.patch(`/inventory/${id}/stock`, { adjustment });
export const getAIPlan = () => api.post<{ plan: string }>('/inventory/ai-insight');