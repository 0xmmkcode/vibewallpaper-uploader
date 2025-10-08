import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Wallpaper,
  Schedule,
  Category,
  Download,
} from '@mui/icons-material';
import { useCategoryStats } from '../hooks/useApi';

export const Dashboard: React.FC = () => {
  const { data: statsData, isLoading: statsLoading } = useCategoryStats();

  const stats = statsData?.data?.data || {};

  const statCards = [
    {
      title: 'Total Wallpapers',
      value: stats.totalWallpapers || 0,
      icon: <Wallpaper />,
      color: '#1976d2',
    },
    {
      title: 'Dynamic Wallpapers',
      value: stats.totalDynamicWallpapers || 0,
      icon: <Schedule />,
      color: '#388e3c',
    },
    {
      title: 'Categories',
      value: stats.totalCategories || 0,
      icon: <Category />,
      color: '#f57c00',
    },
    {
      title: 'Downloads Today',
      value: stats.downloadsToday || 0,
      icon: <Download />,
      color: '#d32f2f',
    },
  ];

  const timePeriodStats = [
    { period: 'Morning (6-12)', count: stats.morningWallpapers || 0, color: '#ff9800' },
    { period: 'Afternoon (12-18)', count: stats.afternoonWallpapers || 0, color: '#2196f3' },
    { period: 'Evening (18-22)', count: stats.eveningWallpapers || 0, color: '#9c27b0' },
    { period: 'Night (22-6)', count: stats.nightWallpapers || 0, color: '#424242' },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Overview of your wallpaper collection and system status
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {statsLoading ? (
                        <LinearProgress sx={{ width: 60 }} />
                      ) : (
                        stat.value.toLocaleString()
                      )}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      backgroundColor: stat.color,
                      borderRadius: '50%',
                      p: 1,
                      color: 'white',
                    }}
                  >
                    {stat.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Time Period Stats */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Dynamic Wallpapers by Time Period
          </Typography>
          <Grid container spacing={2}>
            {timePeriodStats.map((timeStat, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Box
                  sx={{
                    p: 2,
                    border: `2px solid ${timeStat.color}`,
                    borderRadius: 2,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="h5" sx={{ color: timeStat.color }}>
                    {timeStat.count}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {timeStat.period}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            System Status
          </Typography>
          <Box display="flex" flexWrap="wrap" gap={1}>
            <Chip
              label="API Online"
              color="success"
              variant="outlined"
            />
            <Chip
              label="Firebase Connected"
              color="success"
              variant="outlined"
            />
            <Chip
              label="Pexels API"
              color="success"
              variant="outlined"
            />
            <Chip
              label="Pixabay API"
              color="success"
              variant="outlined"
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
