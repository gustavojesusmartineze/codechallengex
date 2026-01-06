import {expect, test, vi} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event'
import Inventory from '../Inventory.tsx';
import * as api from '../api/inventory';
import type { AxiosResponse } from 'axios';

// Mock the API module
vi.mock('../api/inventory', () => ({
  getItems: vi.fn(),
  updateStock: vi.fn(),
  getAIPlan: vi.fn(),
}));

const createMockResponse = <T,>(data: T): AxiosResponse<T> => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: {} as any,
});

test('renders inventory', () => {
  vi.mocked(api.getItems).mockResolvedValue(createMockResponse([]));
  render(<Inventory />);
  expect(screen.getByText('Smart Inventory')).toBeInTheDocument();
});

test('show inventory content', () => {
  vi.mocked(api.getItems).mockResolvedValue(createMockResponse([]));
  render(<Inventory/>);
  expect(screen.getByRole('table')).toBeInTheDocument();
});

test('Generate Restock plan', async () => {
  // Setup mocks
  vi.mocked(api.getItems).mockResolvedValue(createMockResponse([]));
  const mockPlan = 'AI Restock Plan:\nOrder 18 more "Screws" (currently 80% below threshold).';
  vi.mocked(api.getAIPlan).mockResolvedValue(createMockResponse({ plan: mockPlan }));

  const user = userEvent.setup();
  render(<Inventory/>);
  
  // Verify initial button state
  const button = screen.getByRole('button', { name: /Generate AI Restock Plan/i });
  
  expect(button).not.toBeDisabled();
  
  // Click the button
  await user.click(button);
  
  // Verify button is disabled and shows "Analyzing..." during API call
  waitFor(() => {
    expect(screen.getByRole('button', { name: /Analyzing.../i })).toBeDisabled();
  });
  
  // Wait for the API call to complete and button to be enabled again
  await waitFor(() => {
    expect(screen.getByRole('button', { name: /Generate AI Restock Plan/i })).not.toBeDisabled();
  }, { timeout: 3000 });

  // Verify the AI plan text appears
  expect(screen.getByText(/AI Restock Plan:/i)).toBeInTheDocument();
  expect(screen.getByText(/Order 18 more "Screws"/i)).toBeInTheDocument();
});
test('Healthy Inventory', async ()=>{
  vi.mocked(api.getItems).mockResolvedValue(createMockResponse([]));
  const mockPlan ='Inventory levels are healthy. No restocking needed at this time.';
  vi.mocked(api.getAIPlan).mockResolvedValue(createMockResponse({ plan: mockPlan }));
 
  const user = userEvent.setup();
  render(<Inventory/>);

   // Verify initial button state
   const button = screen.getByRole('button', { name: /Generate AI Restock Plan/i });
  
   expect(button).not.toBeDisabled();
   
   // Click the button
   await user.click(button);
   
  
   // Wait for the API call to complete and button to be enabled again
   await waitFor(() => {
     expect(screen.getByRole('button', { name: /Generate AI Restock Plan/i })).not.toBeDisabled();
    }, { timeout: 3000 });
    
    // Verify the AI plan text appears
    expect(screen.getByText(/Inventory levels are healthy. No restocking needed at this time./i)).toBeInTheDocument(); 

});