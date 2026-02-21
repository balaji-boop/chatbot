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
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add as AddIcon,
  Restaurant as RestaurantIcon,
  RestaurantMenu as NutritionIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  ExpandMore as ExpandMoreIcon,
  LocalDining as MealIcon,
  Favorite as FavoriteIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import aiService from '../services/aiService';

function DietPlanner() {
  const [healthProfile, setHealthProfile] = useState({
    age: 30,
    weight: 70,
    height: 170,
    activityLevel: 'moderate',
    conditions: ['diabetes'],
    weightGoal: 'maintain',
    dietaryRestrictions: ['vegetarian'],
    allergies: []
  });

  const [userDiseases, setUserDiseases] = useState([]);

  const [mealPlan, setMealPlan] = useState({
    breakfast: [
      { name: 'Oatmeal with Berries', calories: 250, protein: 8, carbs: 45, fat: 5, completed: true },
      { name: 'Greek Yogurt', calories: 120, protein: 15, carbs: 8, fat: 2, completed: true }
    ],
    lunch: [
      { name: 'Grilled Chicken Salad', calories: 350, protein: 25, carbs: 15, fat: 12, completed: false },
      { name: 'Quinoa Bowl', calories: 280, protein: 12, carbs: 45, fat: 8, completed: false }
    ],
    dinner: [
      { name: 'Salmon with Vegetables', calories: 400, protein: 30, carbs: 20, fat: 15, completed: false },
      { name: 'Brown Rice', calories: 150, protein: 3, carbs: 30, fat: 1, completed: false }
    ],
    snacks: [
      { name: 'Almonds', calories: 160, protein: 6, carbs: 6, fat: 14, completed: false },
      { name: 'Apple', calories: 80, protein: 0, carbs: 20, fat: 0, completed: true }
    ]
  });

  const [nutritionGoals, setNutritionGoals] = useState({
    calories: 2000,
    protein: 120,
    carbs: 250,
    fat: 65,
    fiber: 25
  });

  const [dailyProgress, setDailyProgress] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState('');
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: ''
  });

  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    // Generate AI recommendations based on health profile
    const aiRecommendations = aiService.generateDietRecommendations(healthProfile);
    setRecommendations(aiRecommendations);
    
    // Calculate daily progress
    calculateDailyProgress();
  }, [mealPlan]);

  const calculateDailyProgress = () => {
    let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0, totalFiber = 0;
    
    Object.values(mealPlan).forEach(meals => {
      meals.forEach(meal => {
        if (meal.completed) {
          totalCalories += meal.calories;
          totalProtein += meal.protein;
          totalCarbs += meal.carbs;
          totalFat += meal.fat;
          totalFiber += meal.fiber || 0;
        }
      });
    });
    
    setDailyProgress({
      calories: totalCalories,
      protein: totalProtein,
      carbs: totalCarbs,
      fat: totalFat,
      fiber: totalFiber
    });
  };

  const handleAddFood = (mealType) => {
    setSelectedMeal(mealType);
    setNewFood({
      name: '',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: ''
    });
    setOpenDialog(true);
  };

  const handleSubmitFood = () => {
    if (!newFood.name || !newFood.calories) {
      toast.error('Please fill in at least name and calories');
      return;
    }

    const foodItem = {
      name: newFood.name,
      calories: parseInt(newFood.calories),
      protein: parseFloat(newFood.protein) || 0,
      carbs: parseFloat(newFood.carbs) || 0,
      fat: parseFloat(newFood.fat) || 0,
      fiber: parseFloat(newFood.fiber) || 0,
      completed: false
    };

    setMealPlan(prev => ({
      ...prev,
      [selectedMeal]: [...prev[selectedMeal], foodItem]
    }));

    setOpenDialog(false);
    toast.success('Food item added successfully');
  };

  const toggleMealCompletion = (mealType, index) => {
    setMealPlan(prev => ({
      ...prev,
      [mealType]: prev[mealType].map((meal, i) => 
        i === index ? { ...meal, completed: !meal.completed } : meal
      )
    }));
  };

  const getProgressPercentage = (current, goal) => {
    return Math.min((current / goal) * 100, 100);
  };

  const getProgressColor = (current, goal) => {
    const percentage = (current / goal) * 100;
    if (percentage >= 90) return 'success';
    if (percentage >= 70) return 'warning';
    return 'error';
  };

  // Disease-specific meal recommendations
  const getDiseaseSpecificFoods = (diseases) => {
    const diseaseFoods = {
      diabetes: {
        breakfast: [
          { name: 'Steel-cut Oatmeal with Berries', calories: 200, protein: 8, carbs: 35, fat: 4, fiber: 6 },
          { name: 'Greek Yogurt with Nuts', calories: 150, protein: 15, carbs: 8, fat: 8, fiber: 2 },
          { name: 'Vegetable Omelet', calories: 180, protein: 12, carbs: 5, fat: 12, fiber: 2 }
        ],
        lunch: [
          { name: 'Grilled Chicken with Quinoa', calories: 320, protein: 28, carbs: 25, fat: 10, fiber: 4 },
          { name: 'Lentil Soup with Vegetables', calories: 250, protein: 15, carbs: 35, fat: 5, fiber: 8 },
          { name: 'Salmon with Sweet Potato', calories: 350, protein: 25, carbs: 30, fat: 12, fiber: 5 }
        ],
        dinner: [
          { name: 'Baked Fish with Vegetables', calories: 280, protein: 25, carbs: 15, fat: 8, fiber: 6 },
          { name: 'Turkey Meatballs with Zucchini', calories: 300, protein: 22, carbs: 12, fat: 15, fiber: 4 },
          { name: 'Chicken Stir-fry with Brown Rice', calories: 320, protein: 20, carbs: 35, fat: 8, fiber: 5 }
        ],
        snacks: [
          { name: 'Almonds (1/4 cup)', calories: 160, protein: 6, carbs: 6, fat: 14, fiber: 4 },
          { name: 'Apple with Cinnamon', calories: 80, protein: 0, carbs: 20, fat: 0, fiber: 4 },
          { name: 'Celery with Peanut Butter', calories: 120, protein: 4, carbs: 8, fat: 8, fiber: 2 }
        ]
      },
      hypertension: {
        breakfast: [
          { name: 'Oatmeal with Banana', calories: 220, protein: 8, carbs: 40, fat: 4, fiber: 6, sodium: 5 },
          { name: 'Greek Yogurt with Berries', calories: 140, protein: 12, carbs: 15, fat: 3, fiber: 3, sodium: 50 },
          { name: 'Whole Grain Toast with Avocado', calories: 200, protein: 6, carbs: 25, fat: 10, fiber: 8, sodium: 150 }
        ],
        lunch: [
          { name: 'Grilled Chicken Salad (Low Sodium)', calories: 300, protein: 25, carbs: 12, fat: 15, fiber: 4, sodium: 200 },
          { name: 'Quinoa with Vegetables', calories: 250, protein: 8, carbs: 40, fat: 6, fiber: 6, sodium: 100 },
          { name: 'Baked Salmon with Herbs', calories: 280, protein: 22, carbs: 5, fat: 18, fiber: 0, sodium: 80 }
        ],
        dinner: [
          { name: 'Herb-crusted Fish', calories: 250, protein: 20, carbs: 8, fat: 12, fiber: 2, sodium: 120 },
          { name: 'Turkey Breast with Vegetables', calories: 220, protein: 25, carbs: 10, fat: 8, fiber: 4, sodium: 150 },
          { name: 'Vegetable Stir-fry (Low Sodium)', calories: 180, protein: 6, carbs: 25, fat: 6, fiber: 6, sodium: 100 }
        ],
        snacks: [
          { name: 'Unsalted Nuts', calories: 160, protein: 6, carbs: 6, fat: 14, fiber: 4, sodium: 0 },
          { name: 'Fresh Fruit', calories: 60, protein: 1, carbs: 15, fat: 0, fiber: 3, sodium: 0 },
          { name: 'Vegetable Sticks', calories: 25, protein: 1, carbs: 5, fat: 0, fiber: 2, sodium: 5 }
        ]
      },
      heart_disease: {
        breakfast: [
          { name: 'Oatmeal with Walnuts', calories: 250, protein: 8, carbs: 35, fat: 8, fiber: 6, omega3: 2.5 },
          { name: 'Greek Yogurt with Flax Seeds', calories: 160, protein: 15, carbs: 10, fat: 6, fiber: 4, omega3: 1.8 },
          { name: 'Whole Grain Toast with Olive Oil', calories: 180, protein: 6, carbs: 25, fat: 8, fiber: 6, omega3: 0.5 }
        ],
        lunch: [
          { name: 'Grilled Salmon Salad', calories: 320, protein: 25, carbs: 15, fat: 18, fiber: 4, omega3: 3.2 },
          { name: 'Quinoa with Avocado', calories: 280, protein: 8, carbs: 35, fat: 12, fiber: 6, omega3: 0.3 },
          { name: 'Tuna Salad (Light Mayo)', calories: 250, protein: 20, carbs: 8, fat: 12, fiber: 2, omega3: 1.5 }
        ],
        dinner: [
          { name: 'Baked Salmon with Herbs', calories: 300, protein: 25, carbs: 5, fat: 20, fiber: 0, omega3: 4.0 },
          { name: 'Grilled Chicken with Olive Oil', calories: 280, protein: 22, carbs: 8, fat: 15, fiber: 2, omega3: 0.2 },
          { name: 'Lentil Curry with Vegetables', calories: 250, protein: 12, carbs: 35, fat: 6, fiber: 8, omega3: 0.1 }
        ],
        snacks: [
          { name: 'Walnuts (1/4 cup)', calories: 200, protein: 5, carbs: 4, fat: 20, fiber: 2, omega3: 2.5 },
          { name: 'Chia Seed Pudding', calories: 120, protein: 4, carbs: 12, fat: 6, fiber: 8, omega3: 2.0 },
          { name: 'Flax Seed Crackers', calories: 80, protein: 3, carbs: 8, fat: 4, fiber: 4, omega3: 1.2 }
        ]
      }
    };

    // Default foods if no specific disease
    const defaultFoods = {
      breakfast: [
        { name: 'Oatmeal with Berries', calories: 250, protein: 8, carbs: 45, fat: 5, fiber: 6 },
        { name: 'Greek Yogurt with Honey', calories: 180, protein: 18, carbs: 15, fat: 3, fiber: 2 },
        { name: 'Whole Grain Toast with Avocado', calories: 220, protein: 6, carbs: 25, fat: 12, fiber: 8 }
      ],
      lunch: [
        { name: 'Grilled Chicken Salad', calories: 350, protein: 25, carbs: 15, fat: 12, fiber: 4 },
        { name: 'Quinoa Bowl with Vegetables', calories: 280, protein: 12, carbs: 45, fat: 8, fiber: 6 },
        { name: 'Tuna Sandwich on Whole Grain', calories: 320, protein: 20, carbs: 35, fat: 10, fiber: 5 }
      ],
      dinner: [
        { name: 'Salmon with Roasted Vegetables', calories: 400, protein: 30, carbs: 20, fat: 15, fiber: 6 },
        { name: 'Lean Beef Stir Fry', calories: 380, protein: 28, carbs: 25, fat: 18, fiber: 4 },
        { name: 'Vegetarian Lentil Curry', calories: 320, protein: 15, carbs: 50, fat: 8, fiber: 8 }
      ],
      snacks: [
        { name: 'Almonds (1/4 cup)', calories: 160, protein: 6, carbs: 6, fat: 14, fiber: 4 },
        { name: 'Apple with Peanut Butter', calories: 200, protein: 4, carbs: 25, fat: 10, fiber: 5 },
        { name: 'Carrot Sticks with Hummus', calories: 120, protein: 4, carbs: 15, fat: 6, fiber: 4 }
      ]
    };

    // If user has diseases, prioritize disease-specific foods
    if (diseases && diseases.length > 0) {
      // For now, use the first disease's recommendations
      // In a real app, you might want to combine recommendations
      const primaryDisease = diseases[0];
      return diseaseFoods[primaryDisease] || defaultFoods;
    }

    return defaultFoods;
  };

  const suggestedFoods = getDiseaseSpecificFoods(userDiseases);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Diet Planner
      </Typography>

      {/* Health Profile Summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            Your Health Profile
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Age</Typography>
              <Typography variant="h6">{healthProfile.age} years</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Weight</Typography>
              <Typography variant="h6">{healthProfile.weight} kg</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Activity Level</Typography>
              <Typography variant="h6">{healthProfile.activityLevel}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Goal</Typography>
              <Typography variant="h6">{healthProfile.weightGoal}</Typography>
            </Grid>
          </Grid>
          
          {/* Disease Selection */}
          <Box sx={{ mt: 3 }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
              Select Your Health Conditions (for personalized meal recommendations):
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
              {['diabetes', 'hypertension', 'heart_disease'].map(disease => (
                <Chip
                  key={disease}
                  label={disease.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  color={userDiseases.includes(disease) ? 'primary' : 'default'}
                  variant={userDiseases.includes(disease) ? 'filled' : 'outlined'}
                  clickable
                  onClick={() => {
                    if (userDiseases.includes(disease)) {
                      setUserDiseases(prev => prev.filter(d => d !== disease));
                    } else {
                      setUserDiseases(prev => [...prev, disease]);
                    }
                  }}
                />
              ))}
            </Box>
          </Box>

          <Box sx={{ mt: 2 }}>
            {healthProfile.conditions.map(condition => (
              <Chip key={condition} label={condition} color="warning" size="small" sx={{ mr: 1 }} />
            ))}
            {healthProfile.dietaryRestrictions.map(restriction => (
              <Chip key={restriction} label={restriction} color="info" size="small" sx={{ mr: 1 }} />
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* AI Recommendations */}
      <Alert severity="info" sx={{ mb: 3 }} icon={<InfoIcon />}>
        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
          AI-Powered Diet Recommendations
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2 }}>
          {recommendations.map((rec, index) => (
            <li key={index}>
              <Typography variant="body2">{rec}</Typography>
            </li>
          ))}
        </Box>
      </Alert>

      <Grid container spacing={3}>
        {/* Nutrition Progress */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Daily Nutrition Progress
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Calories</Typography>
                  <Box component="span" sx={{ typography: 'body2' }}>
                    {dailyProgress.calories} / {nutritionGoals.calories}
                  </Box>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressPercentage(dailyProgress.calories, nutritionGoals.calories)}
                  color={getProgressColor(dailyProgress.calories, nutritionGoals.calories)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Protein</Typography>
                  <Box component="span" sx={{ typography: 'body2' }}>
                    {dailyProgress.protein}g / {nutritionGoals.protein}g
                  </Box>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressPercentage(dailyProgress.protein, nutritionGoals.protein)}
                  color={getProgressColor(dailyProgress.protein, nutritionGoals.protein)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Carbs</Typography>
                  <Box component="span" sx={{ typography: 'body2' }}>
                    {dailyProgress.carbs}g / {nutritionGoals.carbs}g
                  </Box>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressPercentage(dailyProgress.carbs, nutritionGoals.carbs)}
                  color={getProgressColor(dailyProgress.carbs, nutritionGoals.carbs)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Fat</Typography>
                  <Box component="span" sx={{ typography: 'body2' }}>
                    {dailyProgress.fat}g / {nutritionGoals.fat}g
                  </Box>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressPercentage(dailyProgress.fat, nutritionGoals.fat)}
                  color={getProgressColor(dailyProgress.fat, nutritionGoals.fat)}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Meal Plan */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Today's Meal Plan
              </Typography>

              {Object.entries(mealPlan).map(([mealType, meals]) => (
                <Accordion key={mealType} defaultExpanded>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <MealIcon />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                          {mealType}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {meals.filter(m => m.completed).length} of {meals.length} completed
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddFood(mealType);
                        }}
                      >
                        Add Food
                      </Button>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List dense>
                      {meals.map((meal, index) => (
                        <ListItem key={index} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}>
                          <ListItemIcon>
                            <CheckCircleIcon 
                              color={meal.completed ? 'success' : 'disabled'}
                              onClick={() => toggleMealCompletion(mealType, index)}
                              sx={{ cursor: 'pointer' }}
                            />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography 
                                  variant="body1" 
                                  sx={{ 
                                    textDecoration: meal.completed ? 'line-through' : 'none',
                                    color: meal.completed ? 'text.secondary' : 'text.primary'
                                  }}
                                >
                                  {meal.name}
                                </Typography>
                                <Chip 
                                  label={`${meal.calories} cal`} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                <Chip label={`P: ${meal.protein}g`} size="small" />
                                <Chip label={`C: ${meal.carbs}g`} size="small" />
                                <Chip label={`F: ${meal.fat}g`} size="small" />
                                {meal.fiber > 0 && <Chip label={`Fiber: ${meal.fiber}g`} size="small" />}
                              </Box>
                            }
                          />
                        </ListItem>
                      ))}
                    </List>

                    {/* Suggested Foods */}
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                        Suggested Foods for {mealType}:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {suggestedFoods[mealType].map((food, index) => (
                          <Chip
                            key={index}
                            label={`${food.name} (${food.calories} cal)`}
                            size="small"
                            variant="outlined"
                            clickable
                            onClick={() => {
                              setNewFood(food);
                              setSelectedMeal(mealType);
                              setOpenDialog(true);
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add Food Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Add Food to {selectedMeal}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Food Name"
                value={newFood.name}
                onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Calories"
                type="number"
                value={newFood.calories}
                onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Protein (g)"
                type="number"
                value={newFood.protein}
                onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Carbohydrates (g)"
                type="number"
                value={newFood.carbs}
                onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Fat (g)"
                type="number"
                value={newFood.fat}
                onChange={(e) => setNewFood({ ...newFood, fat: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Fiber (g)"
                type="number"
                value={newFood.fiber}
                onChange={(e) => setNewFood({ ...newFood, fiber: e.target.value })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitFood} variant="contained">
            Add Food
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default DietPlanner;
