import { QueryClient } from '@tanstack/react-query';
import { readContractQueryKey } from '@wagmi/core/query';
import { rarityBalancesConfig, mintCountConfig, burnCountConfig } from './contractReads';

// As the project scope is so small, invalidating all queries (3) doesn't hurt.
export async function invalidateAccountQueries(queryClient: QueryClient, address: string) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: readContractQueryKey(rarityBalancesConfig(address)) }),
    queryClient.invalidateQueries({ queryKey: readContractQueryKey(mintCountConfig(address)) }),
    queryClient.invalidateQueries({ queryKey: readContractQueryKey(burnCountConfig(address)) }),
  ]);
}
