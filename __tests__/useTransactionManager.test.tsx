import { renderHook, act } from '@testing-library/react';
import { useTransactionManager } from '@/lib/hooks/useTransactionManager';
import { useWaitForTransactionReceipt } from 'wagmi';
import toast from 'react-hot-toast';
import { invalidateAccountQueries } from '@/lib/queryInvalidations';

jest.mock('wagmi', () => ({
  useWaitForTransactionReceipt: jest.fn(),
}));

jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
  loading: jest.fn(),
  dismiss: jest.fn(),
}));

jest.mock('@/lib/queryInvalidations', () => ({
  invalidateAccountQueries: jest.fn(),
}));

const mockQueryClient = { invalidateQueries: jest.fn() } as any;

describe('useTransactionManager', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('handles transaction promise, shows submitting then waiting toast', async () => {
    (useWaitForTransactionReceipt as jest.Mock).mockReturnValue({ isSuccess: false, isError: false });
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, undefined)
    );

    await act(async () => {
      await result.current.handleTx(Promise.resolve('0x123'));
    });

    expect(toast.loading).toHaveBeenNthCalledWith(1, 'Submitting transaction...');
    expect(toast.dismiss).toHaveBeenCalledWith('toast-id');
    expect(toast.loading).toHaveBeenNthCalledWith(2, 'Waiting for confirmation...', { id: '0x123' });
    expect(result.current.pendingHash).toBe('0x123');
  });

  it('fires success toast and invalidates queries on success', () => {
    (useWaitForTransactionReceipt as jest.Mock).mockReturnValue({ isSuccess: true, isError: false });

    const { result, rerender } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress')
    );

    act(() => {
      result.current.setPendingHash('0xabc');
    });

    rerender();

    expect(toast.success).toHaveBeenCalledWith('Transaction confirmed', { id: '0xabc' });
    expect(invalidateAccountQueries).toHaveBeenCalledWith(mockQueryClient, '0xAddress');
    expect(result.current.pendingHash).toBeUndefined();
  });

  it('fires error toast on receipt error', () => {
    (useWaitForTransactionReceipt as jest.Mock).mockReturnValue({ isSuccess: false, isError: true });

    const { result, rerender } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress')
    );

    act(() => {
      result.current.setPendingHash('0xdef');
    });

    rerender();

    expect(toast.error).toHaveBeenCalledWith('Transaction failed', { id: '0xdef' });
    expect(result.current.pendingHash).toBeUndefined();
    expect(invalidateAccountQueries).not.toHaveBeenCalled();
  });

  it('uses custom messages if provided', async () => {
    (useWaitForTransactionReceipt as jest.Mock).mockReturnValue({ isSuccess: true, isError: false });
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    const { result, rerender } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress', {
        loading: 'Custom loading...',
        success: 'Custom success!',
        error: 'Custom fail!',
      })
    );

    // handleTx
    await act(async () => {
      await result.current.handleTx(Promise.resolve('0x777'));
    });

    expect(toast.loading).toHaveBeenCalledWith('Custom loading...', { id: '0x777' });

    // simulate success
    act(() => {
      result.current.setPendingHash('0x777');
    });
    rerender();

    expect(toast.success).toHaveBeenCalledWith('Custom success!', { id: '0x777' });
  });

  it('shows error toast if promise rejects in handleTx', async () => {
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, undefined)
    );

    await act(async () => {
      await result.current.handleTx(Promise.reject(new Error('boom')));
    });

    expect(toast.error).toHaveBeenCalledWith('Transaction failed', { id: 'toast-id' });
  });
});
