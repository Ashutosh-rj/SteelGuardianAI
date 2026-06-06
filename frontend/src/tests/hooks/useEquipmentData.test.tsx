import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEquipmentList } from '../../hooks/useApi';
import { describe, it, expect, vi } from 'vitest';
import axios from 'axios';

vi.mock('axios');

const queryClient = new QueryClient();
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
);

describe('useEquipmentList hook', () => {
  it('fetches equipment data successfully', async () => {
    const mockData = [{ id: '1', name: 'Furnace' }];
    vi.mocked(axios.get).mockResolvedValue({ data: mockData });
    
    const { result } = renderHook(() => useEquipmentList(), { wrapper });
    
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockData);
  });
  
  it('handles error states', async () => {
    vi.mocked(axios.get).mockRejectedValue(new Error('Network Error'));
    
    const { result } = renderHook(() => useEquipmentList(), { wrapper });
    
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('Network Error');
  });
});
