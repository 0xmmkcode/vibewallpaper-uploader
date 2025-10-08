import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  Divider,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { useDownloadWallpapers, useDownloadDynamicWallpapers } from '../hooks/useApi';

export const DownloadManager: React.FC = () => {
  const [regularForm, setRegularForm] = useState({
    category: '',
    keyword: '',
    maxImages: 10,
    source: 'both',
  });

  const [dynamicForm, setDynamicForm] = useState({
    timePeriod: 1,
    maxImages: 10,
    source: 'both',
  });

  const downloadWallpapersMutation = useDownloadWallpapers();
  const downloadDynamicMutation = useDownloadDynamicWallpapers();

  const timePeriods = [
    { value: 1, label: 'Morning (6:00 - 12:00)', color: '#ff9800' },
    { value: 2, label: 'Afternoon (12:00 - 18:00)', color: '#2196f3' },
    { value: 3, label: 'Evening (18:00 - 22:00)', color: '#9c27b0' },
    { value: 4, label: 'Night (22:00 - 6:00)', color: '#424242' },
  ];

  const handleRegularDownload = async () => {
    if (!regularForm.category || !regularForm.keyword) {
      return;
    }

    try {
      await downloadWallpapersMutation.mutateAsync(regularForm);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDynamicDownload = async () => {
    try {
      await downloadDynamicMutation.mutateAsync({
        timePeriod: dynamicForm.timePeriod,
        data: {
          maxImages: dynamicForm.maxImages,
          source: dynamicForm.source,
        },
      });
    } catch (error) {
      console.error('Dynamic download failed:', error);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Download Manager
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Download new wallpapers from Pexels and Pixabay
      </Typography>

      <Grid container spacing={3}>
        {/* Regular Wallpaper Download */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
                <DownloadIcon sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Download Regular Wallpapers
                </Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Category"
                    value={regularForm.category}
                    onChange={(e) => setRegularForm({ ...regularForm, category: e.target.value })}
                    placeholder="e.g., nature, city, abstract"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Keyword"
                    value={regularForm.keyword}
                    onChange={(e) => setRegularForm({ ...regularForm, keyword: e.target.value })}
                    placeholder="e.g., mountain landscape, urban skyline"
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Max Images"
                    value={regularForm.maxImages}
                    onChange={(e) => setRegularForm({ ...regularForm, maxImages: parseInt(e.target.value) || 10 })}
                    inputProps={{ min: 1, max: 50 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Source</InputLabel>
                    <Select
                      value={regularForm.source}
                      onChange={(e) => setRegularForm({ ...regularForm, source: e.target.value })}
                      label="Source"
                    >
                      <MenuItem value="both">Both (Pexels + Pixabay)</MenuItem>
                      <MenuItem value="pexels">Pexels Only</MenuItem>
                      <MenuItem value="pixabay">Pixabay Only</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleRegularDownload}
                    disabled={downloadWallpapersMutation.isPending || !regularForm.category || !regularForm.keyword}
                    startIcon={downloadWallpapersMutation.isPending ? <CircularProgress size={20} /> : <DownloadIcon />}
                  >
                    {downloadWallpapersMutation.isPending ? 'Downloading...' : 'Download Wallpapers'}
                  </Button>
                </Grid>
              </Grid>

              {downloadWallpapersMutation.isSuccess && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  Successfully downloaded {downloadWallpapersMutation.data?.data?.data?.results?.successful || 0} wallpapers!
                </Alert>
              )}

              {downloadWallpapersMutation.isError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Download failed: {downloadWallpapersMutation.error?.message || 'Unknown error'}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Dynamic Wallpaper Download */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" sx={{ mb: 2 }}>
                <ScheduleIcon sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Download Dynamic Wallpapers
                </Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Time Period</InputLabel>
                    <Select
                      value={dynamicForm.timePeriod}
                      onChange={(e) => setDynamicForm({ ...dynamicForm, timePeriod: e.target.value as number })}
                      label="Time Period"
                    >
                      {timePeriods.map((period) => (
                        <MenuItem key={period.value} value={period.value}>
                          <Box display="flex" alignItems="center">
                            <Box
                              sx={{
                                width: 12,
                                height: 12,
                                backgroundColor: period.color,
                                borderRadius: '50%',
                                mr: 1,
                              }}
                            />
                            {period.label}
                          </Box>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Max Images"
                    value={dynamicForm.maxImages}
                    onChange={(e) => setDynamicForm({ ...dynamicForm, maxImages: parseInt(e.target.value) || 10 })}
                    inputProps={{ min: 1, max: 50 }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Source</InputLabel>
                    <Select
                      value={dynamicForm.source}
                      onChange={(e) => setDynamicForm({ ...dynamicForm, source: e.target.value })}
                      label="Source"
                    >
                      <MenuItem value="both">Both (Pexels + Pixabay)</MenuItem>
                      <MenuItem value="pexels">Pexels Only</MenuItem>
                      <MenuItem value="pixabay">Pixabay Only</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    fullWidth
                    variant="contained"
                    onClick={handleDynamicDownload}
                    disabled={downloadDynamicMutation.isPending}
                    startIcon={downloadDynamicMutation.isPending ? <CircularProgress size={20} /> : <ScheduleIcon />}
                    sx={{
                      backgroundColor: timePeriods.find(p => p.value === dynamicForm.timePeriod)?.color,
                      '&:hover': {
                        backgroundColor: timePeriods.find(p => p.value === dynamicForm.timePeriod)?.color,
                        opacity: 0.9,
                      },
                    }}
                  >
                    {downloadDynamicMutation.isPending ? 'Downloading...' : 'Download Dynamic Wallpapers'}
                  </Button>
                </Grid>
              </Grid>

              {downloadDynamicMutation.isSuccess && (
                <Alert severity="success" sx={{ mt: 2 }}>
                  Successfully downloaded {downloadDynamicMutation.data?.data?.data?.results?.successful || 0} dynamic wallpapers!
                </Alert>
              )}

              {downloadDynamicMutation.isError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Download failed: {downloadDynamicMutation.error?.message || 'Unknown error'}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Download History */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Downloads
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Download history and statistics will be displayed here
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};
