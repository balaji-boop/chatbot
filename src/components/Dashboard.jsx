import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  LinearProgress,
  Alert,
  Button,
  CircularProgress,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  HealthAndSafety as HealthIcon,
  Psychology as PsychologyIcon,
  Restaurant as DietIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Add as AddIcon,
  LocalDrink as WaterIcon,
  Bedtime as SleepIcon,
} from '@mui/icons-material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import patientService from '../services/patientService';
import dailyEntryService from '../services/dailyEntryService';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

function Dashboard() {
  const { user } = useAuth();
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [healthData, setHealthData] = useState({
    symptoms: [
      { date: '2024-01-01', symptom: 'headache', severity: 'mild' },
      { date: '2024-01-03', symptom: 'fatigue', severity: 'moderate' },
      { date: '2024-01-05', symptom: 'headache', severity: 'severe' },
      { date: '2024-01-07', symptom: 'cough', severity: 'mild' },
      { date: '2024-01-10', symptom: 'fever', severity: 'moderate' },
    ],
    moodEntries: [
      { date: '2024-01-01', mood: 'positive', score: 8 },
      { date: '2024-01-02', mood: 'neutral', score: 5 },
      { date: '2024-01-03', mood: 'negative', score: 3 },
      { date: '2024-01-04', mood: 'positive', score: 7 },
      { date: '2024-01-05', mood: 'negative', score: 2 },
      { date: '2024-01-06', mood: 'positive', score: 6 },
      { date: '2024-01-07', mood: 'positive', score: 8 },
    ],
    dailyEntries: [], // Array to store daily diet, sleep, water entries
    dietCompliance: 75,
    exerciseDays: 4,
    sleepHours: 7.5,
    waterIntake: 6,
  });

  // Load selected profile and daily entries
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        // Get selected profile
        const profileResult = await patientService.getSelectedProfile();
        if (profileResult.success) {
          setSelectedProfile(profileResult.selectedProfile);
          
          // Get patient ID for filtering entries
          const patientId = profileResult.selectedProfile?.profileType === 'patient' 
            ? profileResult.selectedProfile.patientId 
            : null;
          
          // Load daily entries for this profile
          const entriesResult = await dailyEntryService.getDailyEntries(patientId);
          if (entriesResult.success) {
            const entries = entriesResult.dailyEntries || [];
            
            // Calculate averages
            const avgSleep = entries.length > 0 
              ? entries.reduce((sum, e) => sum + (e.sleep || 0), 0) / entries.length 
              : 7.5;
            const avgWater = entries.length > 0
              ? entries.reduce((sum, e) => sum + (e.water || 0), 0) / entries.length
              : 6;
            const avgDiet = entries.length > 0
              ? entries.reduce((sum, e) => sum + (e.diet || 0), 0) / entries.length
              : 75;
            const avgExercise = entries.length > 0
              ? entries.reduce((sum, e) => sum + (e.exercise || 0), 0) / entries.length
              : 0;
            
            setHealthData(prev => ({
              ...prev,
              dailyEntries: entries,
              sleepHours: avgSleep,
              waterIntake: avgWater,
              dietCompliance: avgDiet,
              exerciseDays: Math.round(avgExercise / 30) || 0,
            }));
          } else {
            toast.error(entriesResult.error || 'Failed to load daily entries');
          }
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadData();

    // Listen for profile changes
    const handleProfileChange = () => {
      loadData();
    };

    window.addEventListener('profileChanged', handleProfileChange);
    return () => {
      window.removeEventListener('profileChanged', handleProfileChange);
    };
  }, [user]);

  const [openEntryDialog, setOpenEntryDialog] = useState(false);
  const [entryFormData, setEntryFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    diet: '',
    sleep: '',
    water: '',
    exercise: '',
  });

  // Analyze health status based on entries
  const analyzeHealthStatus = () => {
    if (healthData.dailyEntries.length === 0) {
      return {
        overallHealth: 'stable',
        riskLevel: 'low',
        recommendations: [
          'Start tracking your daily health metrics',
          'Aim for 7-9 hours of sleep',
          'Drink 8 glasses of water daily',
          'Maintain a balanced diet',
        ],
        alerts: [
          { type: 'info', message: 'Add your daily health data to get personalized insights' },
        ]
      };
    }

    // Get recent entries (last 7 days)
    const recentEntries = healthData.dailyEntries
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);

    if (recentEntries.length === 0) {
      return {
        overallHealth: 'stable',
        riskLevel: 'low',
        recommendations: [],
        alerts: []
      };
    }

    // Calculate averages
    const avgSleep = recentEntries.reduce((sum, e) => sum + (parseFloat(e.sleep) || 0), 0) / recentEntries.length;
    const avgWater = recentEntries.reduce((sum, e) => sum + (parseFloat(e.water) || 0), 0) / recentEntries.length;
    const avgDiet = recentEntries.reduce((sum, e) => sum + (parseFloat(e.diet) || 0), 0) / recentEntries.length;
    const avgExercise = recentEntries.reduce((sum, e) => sum + (parseFloat(e.exercise) || 0), 0) / recentEntries.length;

    // Determine health status
    let overallHealth = 'stable';
    let riskLevel = 'low';
    const recommendations = [];
    const alerts = [];

    // Sleep analysis (optimal: 7-9 hours)
    if (avgSleep < 6) {
      riskLevel = 'moderate';
      overallHealth = 'declining';
      recommendations.push('Your sleep is below recommended levels. Aim for 7-9 hours per night.');
      alerts.push({ type: 'warning', message: 'Sleep duration is below recommended levels' });
    } else if (avgSleep >= 7 && avgSleep <= 9) {
      recommendations.push('Great job maintaining healthy sleep patterns!');
    } else if (avgSleep > 9) {
      recommendations.push('Consider if excessive sleep is affecting your daily routine');
    }

    // Water analysis (optimal: 8 glasses)
    if (avgWater < 6) {
      if (riskLevel === 'low') riskLevel = 'moderate';
      if (overallHealth === 'stable') overallHealth = 'declining';
      recommendations.push('Increase water intake to at least 8 glasses daily');
      alerts.push({ type: 'warning', message: 'Water intake is below recommended levels' });
    } else if (avgWater >= 8) {
      recommendations.push('Excellent hydration habits!');
    }

    // Diet analysis (optimal: 80-100%)
    if (avgDiet < 60) {
      if (riskLevel === 'low') riskLevel = 'moderate';
      if (overallHealth === 'stable') overallHealth = 'declining';
      recommendations.push('Focus on improving diet compliance. Aim for balanced meals.');
      alerts.push({ type: 'warning', message: 'Diet compliance needs improvement' });
    } else if (avgDiet >= 80) {
      recommendations.push('Maintaining excellent diet compliance!');
    } else {
      recommendations.push('Continue working on diet compliance');
    }

    // Exercise analysis (optimal: 30+ minutes daily)
    if (avgExercise < 15) {
      if (riskLevel === 'low') riskLevel = 'moderate';
      if (overallHealth === 'stable') overallHealth = 'declining';
      recommendations.push('Aim for at least 30 minutes of exercise daily for optimal health');
      alerts.push({ type: 'warning', message: 'Exercise duration is below recommended levels' });
    } else if (avgExercise >= 30) {
      recommendations.push('Excellent exercise routine! Keep it up!');
    } else {
      recommendations.push('Try to increase exercise duration to 30+ minutes daily');
    }

    // Overall assessment
    if (avgSleep >= 7 && avgSleep <= 9 && avgWater >= 8 && avgDiet >= 80 && avgExercise >= 30) {
      overallHealth = 'improving';
      riskLevel = 'low';
      alerts.push({ type: 'info', message: 'Great job maintaining healthy habits!' });
    }

    return {
      overallHealth,
      riskLevel,
      recommendations,
      alerts
    };
  };

  const [analytics, setAnalytics] = useState({
    overallHealth: 'improving',
    riskLevel: 'low',
    recommendations: [
      'Continue with current exercise routine',
      'Increase water intake to 8 glasses daily',
      'Monitor headache frequency',
      'Maintain consistent sleep schedule',
    ],
    alerts: [
      { type: 'warning', message: 'Headache frequency increased this week' },
      { type: 'info', message: 'Great job maintaining exercise routine!' },
    ]
  });

  // Update analytics when healthData changes
  useEffect(() => {
    const newAnalytics = analyzeHealthStatus();
    setAnalytics(newAnalytics);
  }, [healthData.dailyEntries]);

  const handleAddEntry = () => {
    setEntryFormData({
      date: new Date().toISOString().split('T')[0],
      diet: '',
      sleep: '',
      water: '',
      exercise: '',
    });
    setOpenEntryDialog(true);
  };

  const handleCloseEntryDialog = () => {
    setOpenEntryDialog(false);
  };

  const handleSubmitEntry = async () => {
    if (!entryFormData.diet || !entryFormData.sleep || !entryFormData.water || !entryFormData.exercise) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const patientId = selectedProfile?.profileType === 'patient' 
        ? selectedProfile.patientId 
        : null;

      const entryData = {
        date: entryFormData.date,
        diet: parseFloat(entryFormData.diet),
        sleep: parseFloat(entryFormData.sleep),
        water: parseFloat(entryFormData.water),
        exercise: parseFloat(entryFormData.exercise),
        patientId: patientId,
      };

      const result = await dailyEntryService.createDailyEntry(entryData);
      
      if (result.success) {
        toast.success(result.dailyEntry.date === entryFormData.date ? 
          'Daily entry updated successfully!' : 
          'Daily entry created successfully!');
        
        // Reload entries
        const entriesResult = await dailyEntryService.getDailyEntries(patientId);
        if (entriesResult.success) {
          const entries = entriesResult.dailyEntries || [];
          
          // Calculate averages
          const avgSleep = entries.length > 0 
            ? entries.reduce((sum, e) => sum + (e.sleep || 0), 0) / entries.length 
            : 7.5;
          const avgWater = entries.length > 0
            ? entries.reduce((sum, e) => sum + (e.water || 0), 0) / entries.length
            : 6;
          const avgDiet = entries.length > 0
            ? entries.reduce((sum, e) => sum + (e.diet || 0), 0) / entries.length
            : 75;
          const avgExercise = entries.length > 0
            ? entries.reduce((sum, e) => sum + (e.exercise || 0), 0) / entries.length
            : 0;
          
          setHealthData(prev => ({
            ...prev,
            dailyEntries: entries,
            sleepHours: avgSleep,
            waterIntake: avgWater,
            dietCompliance: avgDiet,
            exerciseDays: Math.round(avgExercise / 30) || 0,
          }));
        }
        
        handleCloseEntryDialog();
      } else {
        toast.error(result.error || 'Failed to save daily entry');
      }
    } catch (error) {
      console.error('Error saving daily entry:', error);
      toast.error('An unexpected error occurred');
    }
  };

  // Symptom frequency chart data
  const symptomData = {
    labels: ['Headache', 'Fatigue', 'Cough', 'Fever', 'Nausea'],
    datasets: [
      {
        label: 'Frequency',
        data: [3, 2, 1, 1, 0],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Mood trend chart data
  const moodData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Mood Score',
        data: [8, 5, 3, 7, 2, 6, 8],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Health metrics chart data
  const healthMetricsData = {
    labels: ['Diet', 'Exercise', 'Sleep', 'Water', 'Mental Health'],
    datasets: [
      {
        label: 'Current Score',
        data: [75, 80, 85, 60, 70],
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 10,
      },
    },
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const getHealthStatusColor = (status) => {
    switch (status) {
      case 'improving': return 'success';
      case 'declining': return 'error';
      case 'stable': return 'warning';
      default: return 'default';
    }
  };

  const getRiskLevelColor = (level) => {
    switch (level) {
      case 'low': return 'success';
      case 'moderate': return 'warning';
      case 'high': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Health Dashboard
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddEntry}
          sx={{ borderRadius: 2 }}
        >
          Add Daily Entry
        </Button>
      </Box>

      {/* Alerts Section */}
      <Box sx={{ mb: 3 }}>
        {analytics.alerts.map((alert, index) => (
          <Alert 
            key={index}
            severity={alert.type} 
            sx={{ mb: 1 }}
            icon={alert.type === 'warning' ? <WarningIcon /> : <CheckCircleIcon />}
          >
            {alert.message}
          </Alert>
        ))}
      </Box>

      <Grid container spacing={3}>
        {/* Health Overview Cards */}
        <Grid item xs={12} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <HealthIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Overall Health
                    </Typography>
                    <Chip 
                      label={analytics.overallHealth}
                      color={getHealthStatusColor(analytics.overallHealth)}
                      size="small"
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'warning.main' }}>
                    <WarningIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Risk Level
                    </Typography>
                    <Chip 
                      label={analytics.riskLevel}
                      color={getRiskLevelColor(analytics.riskLevel)}
                      size="small"
                    />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.main' }}>
                    <ScheduleIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Exercise Days
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                      {healthData.exerciseDays}/7
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={3}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'info.main' }}>
                    <DietIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      Diet Compliance
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                      {healthData.dietCompliance}%
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Charts Section */}
        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Mood Trends (Last 7 Days)
                </Typography>
                <Line data={moodData} options={chartOptions} />
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={6}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Symptom Frequency
                </Typography>
                <Bar data={symptomData} options={barChartOptions} />
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Health Metrics Overview
                </Typography>
                <Bar data={healthMetricsData} options={barChartOptions} />
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Health Recommendations
                </Typography>
                <List dense>
                  {analytics.recommendations.map((rec, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 30 }}>
                        <CheckCircleIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={rec}
                        primaryTypographyProps={{ fontSize: '0.875rem' }}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        {/* Health Metrics Details */}
        <Grid item xs={12}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                  Daily Health Metrics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={3}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Sleep Hours
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {healthData.sleepHours}h
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={(healthData.sleepHours / 8) * 100}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Water Intake
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {healthData.waterIntake} glasses
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={(healthData.waterIntake / 8) * 100}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Diet Compliance
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {healthData.dietCompliance}%
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={healthData.dietCompliance}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Exercise Days
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {healthData.exerciseDays}/7
                      </Typography>
                      <LinearProgress 
                        variant="determinate" 
                        value={(healthData.exerciseDays / 7) * 100}
                        sx={{ mt: 1 }}
                      />
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Add Daily Entry Dialog */}
      <Dialog open={openEntryDialog} onClose={handleCloseEntryDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Add Daily Health Entry</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Date"
              type="date"
              value={entryFormData.date}
              onChange={(e) => setEntryFormData({ ...entryFormData, date: e.target.value })}
              InputLabelProps={{ shrink: true }}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Diet Compliance (%)"
              type="number"
              value={entryFormData.diet}
              onChange={(e) => setEntryFormData({ ...entryFormData, diet: e.target.value })}
              inputProps={{ min: 0, max: 100, step: 1 }}
              helperText="Rate your diet compliance from 0-100%"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Sleep Hours"
              type="number"
              value={entryFormData.sleep}
              onChange={(e) => setEntryFormData({ ...entryFormData, sleep: e.target.value })}
              inputProps={{ min: 0, max: 24, step: 0.5 }}
              helperText="Enter hours of sleep (recommended: 7-9 hours)"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Water Intake (glasses)"
              type="number"
              value={entryFormData.water}
              onChange={(e) => setEntryFormData({ ...entryFormData, water: e.target.value })}
              inputProps={{ min: 0, step: 0.5 }}
              helperText="Number of glasses of water (recommended: 8 glasses)"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              label="Exercise (minutes)"
              type="number"
              value={entryFormData.exercise}
              onChange={(e) => setEntryFormData({ ...entryFormData, exercise: e.target.value })}
              inputProps={{ min: 0, step: 5 }}
              helperText="Minutes of exercise (recommended: 30+ minutes daily)"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseEntryDialog}>Cancel</Button>
          <Button onClick={handleSubmitEntry} variant="contained" disabled={!entryFormData.diet || !entryFormData.sleep || !entryFormData.water || !entryFormData.exercise}>
            Add Entry
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Dashboard;
