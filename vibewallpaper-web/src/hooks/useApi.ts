import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/apiService';

// Wallpaper hooks
export const useWallpapers = (params: {
  limit?: number;
  offset?: number;
  source?: string;
  featured?: boolean;
  q?: string;
} = {}) => {
  return useQuery({
    queryKey: ['wallpapers', params],
    queryFn: () => apiService.getWallpapers(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useWallpaper = (id: string) => {
  return useQuery({
    queryKey: ['wallpaper', id],
    queryFn: () => apiService.getWallpaperById(id),
    enabled: !!id,
  });
};

export const useSearchWallpapers = (query: string, params: {
  limit?: number;
  offset?: number;
  source?: string;
} = {}) => {
  return useQuery({
    queryKey: ['search-wallpapers', query, params],
    queryFn: () => apiService.searchWallpapers(query, params),
    enabled: !!query,
    staleTime: 5 * 60 * 1000,
  });
};

export const useFeaturedWallpapers = (params: {
  limit?: number;
  offset?: number;
  source?: string;
} = {}) => {
  return useQuery({
    queryKey: ['featured-wallpapers', params],
    queryFn: () => apiService.getFeaturedWallpapers(params),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useDownloadWallpapers = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: {
      category: string;
      keyword: string;
      maxImages?: number;
      source?: string;
    }) => apiService.downloadWallpapers(data),
    onSuccess: () => {
      // Invalidate wallpapers queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['wallpapers'] });
      queryClient.invalidateQueries({ queryKey: ['featured-wallpapers'] });
    },
  });
};

// Dynamic wallpaper hooks
export const useDynamicWallpapers = (timePeriod: number, params: {
  limit?: number;
  offset?: number;
  source?: string;
} = {}) => {
  return useQuery({
    queryKey: ['dynamic-wallpapers', timePeriod, params],
    queryFn: () => apiService.getDynamicWallpapers(timePeriod, params),
    enabled: !!timePeriod,
    staleTime: 5 * 60 * 1000,
  });
};

export const useDownloadDynamicWallpapers = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ timePeriod, data }: {
      timePeriod: number;
      data: { maxImages?: number; source?: string };
    }) => apiService.downloadDynamicWallpapers(timePeriod, data),
    onSuccess: (_, { timePeriod }) => {
      // Invalidate dynamic wallpapers queries
      queryClient.invalidateQueries({ queryKey: ['dynamic-wallpapers', timePeriod] });
    },
  });
};

export const useTimePeriodInfo = () => {
  return useQuery({
    queryKey: ['time-period-info'],
    queryFn: () => apiService.getTimePeriodInfo(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Category hooks
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => apiService.getCategories(),
    staleTime: 10 * 60 * 1000,
  });
};

export const useCategory = (id: string) => {
  return useQuery({
    queryKey: ['category', id],
    queryFn: () => apiService.getCategoryById(id),
    enabled: !!id,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { name: string; description: string }) => 
      apiService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: {
      id: string;
      data: { name?: string; description?: string };
    }) => apiService.updateCategory(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['category', id] });
    },
  });
};

export const useCategoryStats = () => {
  return useQuery({
    queryKey: ['category-stats'],
    queryFn: () => apiService.getCategoryStats(),
    staleTime: 5 * 60 * 1000,
  });
};
