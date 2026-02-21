import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Divider,
  Avatar,
  Paper,
  LinearProgress,
  Rating,
  Slider,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Psychology as PsychologyIcon,
  Mood as MoodIcon,
  SelfImprovement as MeditationIcon,
  Favorite as HeartIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Spa as SpaIcon,
  MusicNote as MusicIcon,
  Book as BookIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import aiService from '../services/aiService';

function MentalHealth() {
  const [moodEntries, setMoodEntries] = useState([
    { date: '2024-01-15', mood: 'happy', score: 8, notes: 'Had a great day at work', activities: ['exercise', 'meditation'] },
    { date: '2024-01-14', mood: 'neutral', score: 5, notes: 'Regular day', activities: ['work'] },
    { date: '2024-01-13', mood: 'anxious', score: 3, notes: 'Feeling stressed about upcoming deadline', activities: ['work', 'deep-breathing'] },
    { date: '2024-01-12', mood: 'happy', score: 7, notes: 'Good conversation with friends', activities: ['social', 'exercise'] },
    { date: '2024-01-11', mood: 'sad', score: 2, notes: 'Feeling down today', activities: ['rest'] },
  ]);

  const [currentMood, setCurrentMood] = useState({
    score: 5,
    mood: 'neutral',
    notes: '',
    activities: []
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [wellnessActivities, setWellnessActivities] = useState([
    { name: 'Meditation', completed: true, duration: 10, type: 'mindfulness' },
    { name: 'Deep Breathing', completed: false, duration: 5, type: 'breathing' },
    { name: 'Exercise', completed: true, duration: 30, type: 'physical' },
    { name: 'Reading', completed: false, duration: 20, type: 'intellectual' },
    { name: 'Social Call', completed: false, duration: 15, type: 'social' },
  ]);

  const [resources, setResources] = useState({
    breathing: [
      { title: '4-7-8 Breathing Technique', description: 'Inhale for 4, hold for 7, exhale for 8', duration: '5 min' },
      { title: 'Box Breathing', description: 'Equal inhale, hold, exhale, hold cycles', duration: '3 min' },
    ],
    meditation: [
      { title: 'Mindfulness Meditation', description: 'Focus on present moment awareness', duration: '10 min' },
      { title: 'Body Scan', description: 'Progressive relaxation through body awareness', duration: '15 min' },
    ],
    exercises: [
      { title: 'Progressive Muscle Relaxation', description: 'Tense and relax muscle groups', duration: '10 min' },
      { title: 'Grounding Techniques', description: '5-4-3-2-1 sensory awareness', duration: '5 min' },
    ]
  });

  const [aiInsights, setAiInsights] = useState({
    overallTrend: 'improving',
    recommendations: [
      'Continue with daily meditation practice',
      'Increase social activities',
      'Consider talking to a mental health professional',
      'Maintain regular exercise routine'
    ],
    riskLevel: 'low',
    patterns: ['Mood improves with exercise', 'Stress peaks on workdays']
  });

  const moodLabels = {
    1: 'Very Sad',
    2: 'Sad',
    3: 'Anxious',
    4: 'Stressed',
    5: 'Neutral',
    6: 'Calm',
    7: 'Happy',
    8: 'Very Happy',
    9: 'Excited',
    10: 'Elated'
  };

  const activityOptions = [
    'exercise', 'meditation', 'deep-breathing', 'social', 'work', 'rest', 
    'reading', 'music', 'nature', 'cooking', 'art', 'gaming'
  ];

  const handleAddMoodEntry = () => {
    if (!currentMood.notes.trim()) {
      toast.error('Please add some notes about your mood');
      return;
    }

    const newEntry = {
      date: format(new Date(), 'yyyy-MM-dd'),
      ...currentMood
    };

    setMoodEntries(prev => [newEntry, ...prev]);
    
    // Analyze with AI
    const analysis = aiService.processUserInput(currentMood.notes);
    if (analysis.sentiment.mentalHealthConcerns.length > 0) {
      toast('I notice some concerning patterns. Consider reaching out for support.', {
        icon: '⚠️',
        style: {
          background: '#f57c00',
          color: '#fff',
        },
      });
    }

    setCurrentMood({
      score: 5,
      mood: 'neutral',
      notes: '',
      activities: []
    });
    setOpenDialog(false);
    toast.success('Mood entry added successfully');
  };

  const toggleActivity = (activityName) => {
    setWellnessActivities(prev => 
      prev.map(activity => 
        activity.name === activityName 
          ? { ...activity, completed: !activity.completed }
          : activity
      )
    );
  };

  const getMoodColor = (score) => {
    if (score >= 8) return 'success';
    if (score >= 6) return 'info';
    if (score >= 4) return 'warning';
    return 'error';
  };

  const getMoodIcon = (score) => {
    if (score >= 8) return '😊';
    if (score >= 6) return '🙂';
    if (score >= 4) return '😐';
    if (score >= 2) return '😔';
    return '😢';
  };

  const calculateMoodTrend = () => {
    const recentEntries = moodEntries.slice(0, 7);
    if (recentEntries.length < 2) return 'stable';
    
    const firstHalf = recentEntries.slice(0, Math.floor(recentEntries.length / 2));
    const secondHalf = recentEntries.slice(Math.floor(recentEntries.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, entry) => sum + entry.score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, entry) => sum + entry.score, 0) / secondHalf.length;
    
    if (secondAvg > firstAvg + 1) return 'improving';
    if (secondAvg < firstAvg - 1) return 'declining';
    return 'stable';
  };

  const moodTrend = calculateMoodTrend();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Mental Health & Wellness
      </Typography>

      {/* Quick Stats */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <MoodIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {moodEntries.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Mood Entries
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <TrendingUpIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {moodTrend}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Mood Trend
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <SpaIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {wellnessActivities.filter(a => a.completed).length}/{wellnessActivities.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Daily Activities
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <PsychologyIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {aiInsights.riskLevel}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Risk Level
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* AI Insights Alert */}
      {aiInsights.riskLevel === 'moderate' && (
        <Alert severity="warning" sx={{ mb: 3 }} icon={<WarningIcon />}>
          I notice some concerning patterns in your mood. Consider reaching out to a mental health professional for support.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Mood Tracking */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Mood Tracking
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<MoodIcon />}
                  onClick={() => setOpenDialog(true)}
                  size="small"
                >
                  Add Entry
                </Button>
              </Box>

              <List dense>
                {moodEntries.slice(0, 5).map((entry, index) => (
                  <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                    <ListItemIcon>
                      <Typography variant="h5">{getMoodIcon(entry.score)}</Typography>
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                            {moodLabels[entry.score]}
                          </Typography>
                          <Chip 
                            label={`Score: ${entry.score}`} 
                            color={getMoodColor(entry.score)}
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Box component="span" sx={{ typography: 'body2', color: 'text.secondary', display: 'block' }}>
                            {format(new Date(entry.date), 'MMM dd, yyyy')}
                          </Box>
                          <Box component="span" sx={{ typography: 'body2', mt: 0.5, display: 'block' }}>
                            {entry.notes}
                          </Box>
                          {entry.activities.length > 0 && (
                            <Box sx={{ mt: 1 }}>
                              {entry.activities.map(activity => (
                                <Chip 
                                  key={activity} 
                                  label={activity} 
                                  size="small" 
                                  variant="outlined"
                                  sx={{ mr: 0.5, mb: 0.5 }}
                                />
                              ))}
                            </Box>
                          )}
                        </Box>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Wellness Activities */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Daily Wellness Activities
              </Typography>

              <List dense>
                {wellnessActivities.map((activity, index) => (
                  <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                    <ListItemIcon>
                      <CheckCircleIcon 
                        color={activity.completed ? 'success' : 'disabled'}
                        onClick={() => toggleActivity(activity.name)}
                        sx={{ cursor: 'pointer' }}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography 
                            variant="body1" 
                            sx={{ 
                              textDecoration: activity.completed ? 'line-through' : 'none',
                              color: activity.completed ? 'text.secondary' : 'text.primary'
                            }}
                          >
                            {activity.name}
                          </Typography>
                          <Chip 
                            label={`${activity.duration} min`} 
                            size="small" 
                            variant="outlined"
                          />
                        </Box>
                      }
                      secondary={
                        <Chip 
                          label={activity.type} 
                          size="small" 
                          color="primary"
                          variant="outlined"
                        />
                      }
                    />
                  </ListItem>
                ))}
              </List>

              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                  Progress: {wellnessActivities.filter(a => a.completed).length}/{wellnessActivities.length} completed
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={(wellnessActivities.filter(a => a.completed).length / wellnessActivities.length) * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* AI Recommendations */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                AI-Powered Recommendations
              </Typography>

              <List dense>
                {aiInsights.recommendations.map((rec, index) => (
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

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                Detected Patterns:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {aiInsights.patterns.map((pattern, index) => (
                  <Chip 
                    key={index} 
                    label={pattern} 
                    size="small" 
                    variant="outlined"
                    color="info"
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Wellness Resources */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Wellness Resources
              </Typography>

              <Tabs value={selectedTab} onChange={(e, newValue) => setSelectedTab(newValue)} sx={{ mb: 2 }}>
                <Tab label="Breathing" />
                <Tab label="Meditation" />
                <Tab label="Exercises" />
              </Tabs>

              <Box sx={{ mt: 2 }}>
                {selectedTab === 0 && (
                  <List dense>
                    {resources.breathing.map((resource, index) => (
                      <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                        <ListItemIcon>
                          <SpaIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={resource.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {resource.description}
                              </Typography>
                              <Chip label={resource.duration} size="small" sx={{ mt: 1 }} />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}

                {selectedTab === 1 && (
                  <List dense>
                    {resources.meditation.map((resource, index) => (
                      <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                        <ListItemIcon>
                          <MeditationIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={resource.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {resource.description}
                              </Typography>
                              <Chip label={resource.duration} size="small" sx={{ mt: 1 }} />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}

                {selectedTab === 2 && (
                  <List dense>
                    {resources.exercises.map((resource, index) => (
                      <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                        <ListItemIcon>
                          <HeartIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={resource.title}
                          secondary={
                            <Box>
                              <Typography variant="body2" color="text.secondary">
                                {resource.description}
                              </Typography>
                              <Chip label={resource.duration} size="small" sx={{ mt: 1 }} />
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add Mood Entry Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          How are you feeling today?
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h1" sx={{ mb: 1 }}>
              {getMoodIcon(currentMood.score)}
            </Typography>
            <Typography variant="h6" sx={{ mb: 2 }}>
              {moodLabels[currentMood.score]}
            </Typography>
            <Rating
              value={currentMood.score}
              onChange={(event, newValue) => {
                setCurrentMood(prev => ({ ...prev, score: newValue }));
              }}
              max={10}
              size="large"
            />
          </Box>

          <TextField
            fullWidth
            label="How are you feeling? (Optional notes)"
            value={currentMood.notes}
            onChange={(e) => setCurrentMood(prev => ({ ...prev, notes: e.target.value }))}
            multiline
            rows={3}
            sx={{ mb: 2 }}
          />

          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
            What activities did you do today?
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            {activityOptions.map(activity => (
              <Chip
                key={activity}
                label={activity}
                onClick={() => {
                  setCurrentMood(prev => ({
                    ...prev,
                    activities: prev.activities.includes(activity)
                      ? prev.activities.filter(a => a !== activity)
                      : [...prev.activities, activity]
                  }));
                }}
                color={currentMood.activities.includes(activity) ? 'primary' : 'default'}
                variant={currentMood.activities.includes(activity) ? 'filled' : 'outlined'}
                clickable
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddMoodEntry} variant="contained">
            Save Entry
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default MentalHealth;
