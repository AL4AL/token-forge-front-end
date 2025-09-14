import { renderHook, act } from '@testing-library/react';
import { useTransactionManager } from '@/lib/hooks/useTransactionManager';
import toast from 'react-hot-toast';
import { invalidateAccountQueries } from '@/lib/queryInvalidations';
import { usePublicClient } from 'wagmi';
import { QueryClient } from '@tanstack/react-query';

// Mock everything needed
jest.mock('wagmi', () => ({
  usePublicClient: jest.fn(),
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

const mockQueryClient = {
  invalidateQueries: jest.fn(),
} as unknown as QueryClient;

describe('useTransactionManager', () => {
  let waitForTransactionReceiptMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    // Set up the client mock each time
    waitForTransactionReceiptMock = jest.fn();
    (usePublicClient as jest.Mock).mockReturnValue({
      waitForTransactionReceipt: waitForTransactionReceiptMock,
    });
  });

  it('handles transaction promise, shows submitting then waiting toast', async () => {
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    // Make receipt wait forever (pending)
    waitForTransactionReceiptMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, undefined)
    );

    await act(async () => {
      await result.current.handleTx(Promise.resolve('0x123'));
    });

    expect(toast.loading).toHaveBeenNthCalledWith(1, 'Submitting transaction...');
    expect(toast.dismiss).toHaveBeenCalledWith('toast-id');
    expect(toast.loading).toHaveBeenNthCalledWith(2, 'Waiting for confirmation...', { id: '0x123' });

    // pendingHash is set
    expect(result.current.pendingHash).toBe('0x123');
  });

  it('fires success toast and invalidates queries on success', async () => {
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    // Set up promise + controllable resolve for receipt
    let receiptResolve: () => void;
    const receiptPromise = new Promise<void>((resolve) => {
      receiptResolve = resolve;
    });
    waitForTransactionReceiptMock.mockReturnValue(receiptPromise);

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress')
    );

    await act(async () => {
      await result.current.handleTx(Promise.resolve('0xabc'));
    });

    // Now simulate transaction actually confirming
    await act(async () => {
      receiptResolve();
      await receiptPromise;
    });

    expect(toast.success).toHaveBeenCalledWith('Transaction confirmed', { id: '0xabc' });
    expect(invalidateAccountQueries).toHaveBeenCalledWith(mockQueryClient, '0xAddress');
    // pendingHash should now disappear (no pending)
    expect(result.current.pendingHash).toBeUndefined();
  });

  it('fires error toast on receipt error', async () => {
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    // Set up a promise that rejects
    let rejectReceipt!: (err: unknown) => void;
    const receiptPromise = new Promise<never>((_, reject) => {
      rejectReceipt = reject;
    });
    waitForTransactionReceiptMock.mockReturnValue(receiptPromise);

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress')
    );

    await act(async () => {
      await result.current.handleTx(Promise.resolve('0xdef'));
    });

    await act(async () => {
      rejectReceipt(new Error('Fail'));
      await Promise.resolve();
    });

    expect(toast.error).toHaveBeenCalledWith('Transaction failed', { id: '0xdef' });
    expect(result.current.pendingHash).toBeUndefined();
    expect(invalidateAccountQueries).not.toHaveBeenCalled();
  });

  it('uses custom messages if provided', async () => {
    (toast.loading as jest.Mock).mockReturnValue('toast-id');

    let receiptResolve!: () => void;
    const receiptPromise = new Promise<void>((resolve) => {
      receiptResolve = resolve;
    });
    waitForTransactionReceiptMock.mockReturnValue(receiptPromise);

    const { result } = renderHook(() =>
      useTransactionManager(mockQueryClient, '0xAddress', {
        loading: 'Custom loading...',
        success: 'Custom success!',
        error: 'Custom fail!',
      })
    );

    await act(async () => {
      await result.current.handleTx(Promise.resolve('0x777'));
    });

    expect(toast.loading).toHaveBeenCalledWith('Custom loading...', { id: '0x777' });

    await act(async () => {
      receiptResolve();
      await receiptPromise;
    });

    expect(toast.success).toHaveBeenCalledWith('Custom success!', { id: '0x777' });
    expect(result.current.pendingHash).toBeUndefined();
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