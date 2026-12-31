import { useQuery } from '@tanstack/react-query';
import { getLanguages } from '../api/auth';

export const useLanguages = () => useQuery({ queryKey: ['languages'], queryFn: getLanguages, staleTime: Infinity });
