// AI Service for SmartHealthBot
// This service integrates with the disease prediction model and provides fallback responses

import diseasePredictionService from './diseasePredictionService.js';

class AIService {
  constructor() {
    this.symptomDatabase = {
      'headache': {
        severity: ['mild', 'moderate', 'severe'],
        causes: ['stress', 'dehydration', 'lack of sleep', 'eye strain', 'migraine'],
        recommendations: [
          'Rest in a quiet, dark room',
          'Stay hydrated',
          'Take over-the-counter pain relievers',
          'Practice relaxation techniques',
          'If severe or persistent, consult a doctor'
        ],
        urgency: 'moderate'
      },
      'fever': {
        severity: ['low', 'high', 'very high'],
        causes: ['infection', 'viral illness', 'bacterial infection'],
        recommendations: [
          'Rest and stay hydrated',
          'Take acetaminophen or ibuprofen',
          'Monitor temperature',
          'If fever is above 103°F or lasts more than 3 days, seek medical attention'
        ],
        urgency: 'high'
      },
      'cough': {
        severity: ['dry', 'productive', 'persistent'],
        causes: ['cold', 'flu', 'allergies', 'bronchitis'],
        recommendations: [
          'Stay hydrated',
          'Use honey for soothing',
          'Consider over-the-counter cough medicine',
          'If cough persists for more than 2 weeks, see a doctor'
        ],
        urgency: 'moderate'
      },
      'fatigue': {
        severity: ['mild', 'moderate', 'severe'],
        causes: ['lack of sleep', 'stress', 'poor nutrition', 'medical conditions'],
        recommendations: [
          'Ensure adequate sleep (7-9 hours)',
          'Maintain a balanced diet',
          'Exercise regularly',
          'Manage stress levels',
          'If persistent, consult a healthcare provider'
        ],
        urgency: 'low'
      },
      'nausea': {
        severity: ['mild', 'moderate', 'severe'],
        causes: ['food poisoning', 'motion sickness', 'pregnancy', 'medication side effects'],
        recommendations: [
          'Eat small, bland meals',
          'Stay hydrated with clear fluids',
          'Avoid strong odors',
          'Rest in a comfortable position',
          'If severe or accompanied by other symptoms, seek medical help'
        ],
        urgency: 'moderate'
      }
    };

    this.mentalHealthKeywords = {
      'anxiety': ['worried', 'nervous', 'anxious', 'stress', 'panic'],
      'depression': ['sad', 'hopeless', 'tired', 'worthless', 'empty'],
      'stress': ['overwhelmed', 'pressure', 'tension', 'burnout'],
      'insomnia': ['can\'t sleep', 'sleepless', 'awake', 'tired'],
      'mood': ['happy', 'sad', 'angry', 'irritable', 'moody']
    };

    this.dietRecommendations = {
      'diabetes': [
        'Monitor carbohydrate intake',
        'Choose whole grains over refined grains',
        'Include lean proteins',
        'Eat plenty of vegetables',
        'Limit added sugars'
      ],
      'heart_disease': [
        'Reduce sodium intake',
        'Choose lean proteins',
        'Increase fiber intake',
        'Limit saturated and trans fats',
        'Include omega-3 rich foods'
      ],
      'weight_loss': [
        'Create a calorie deficit',
        'Include protein in every meal',
        'Eat plenty of vegetables',
        'Limit processed foods',
        'Stay hydrated'
      ],
      'general_health': [
        'Eat a variety of fruits and vegetables',
        'Choose whole grains',
        'Include lean proteins',
        'Limit added sugars and salt',
        'Stay hydrated'
      ]
    };
  }

  // NLP Processing - Analyze user input
  processUserInput(input) {
    const lowerInput = input.toLowerCase();
    const words = lowerInput.split(' ');
    
    // Extract symptoms
    const symptoms = this.extractSymptoms(lowerInput);
    
    // Analyze sentiment for mental health
    const sentiment = this.analyzeSentiment(lowerInput);
    
    // Extract health context
    const healthContext = this.extractHealthContext(lowerInput);
    
    return {
      symptoms,
      sentiment,
      healthContext,
      originalInput: input
    };
  }

  // Extract symptoms from user input
  extractSymptoms(input) {
    const foundSymptoms = [];
    
    for (const [symptom, data] of Object.entries(this.symptomDatabase)) {
      if (input.includes(symptom)) {
        foundSymptoms.push({
          name: symptom,
          ...data
        });
      }
    }
    
    return foundSymptoms;
  }

  // Sentiment analysis for mental health
  analyzeSentiment(input) {
    let score = 0;
    let detectedMood = 'neutral';
    
    // Positive indicators
    const positiveWords = ['good', 'great', 'happy', 'better', 'improved', 'relieved'];
    // Negative indicators
    const negativeWords = ['bad', 'terrible', 'sad', 'worse', 'pain', 'sick', 'anxious'];
    
    positiveWords.forEach(word => {
      if (input.includes(word)) score += 1;
    });
    
    negativeWords.forEach(word => {
      if (input.includes(word)) score -= 1;
    });
    
    if (score > 0) detectedMood = 'positive';
    else if (score < 0) detectedMood = 'negative';
    
    return {
      score,
      mood: detectedMood,
      mentalHealthConcerns: this.detectMentalHealthConcerns(input)
    };
  }

  // Detect mental health concerns
  detectMentalHealthConcerns(input) {
    const concerns = [];
    
    for (const [condition, keywords] of Object.entries(this.mentalHealthKeywords)) {
      if (keywords.some(keyword => input.includes(keyword))) {
        concerns.push(condition);
      }
    }
    
    return concerns;
  }

  // Extract health context
  extractHealthContext(input) {
    const context = {
      age: this.extractAge(input),
      existingConditions: this.extractExistingConditions(input),
      medications: this.extractMedications(input),
      lifestyle: this.extractLifestyleInfo(input)
    };
    
    return context;
  }

  extractAge(input) {
    const ageMatch = input.match(/(\d+)\s*(?:years?\s*old|y\.?o\.?)/i);
    return ageMatch ? parseInt(ageMatch[1]) : null;
  }

  extractExistingConditions(input) {
    const conditions = ['diabetes', 'hypertension', 'asthma', 'heart disease', 'arthritis'];
    return conditions.filter(condition => input.includes(condition));
  }

  extractMedications(input) {
    const medMatch = input.match(/taking\s+([^,\.]+)/i);
    return medMatch ? [medMatch[1].trim()] : [];
  }

  extractLifestyleInfo(input) {
    const lifestyle = {};
    
    if (input.includes('exercise') || input.includes('workout')) {
      lifestyle.exercise = true;
    }
    if (input.includes('smoke') || input.includes('smoking')) {
      lifestyle.smoking = true;
    }
    if (input.includes('alcohol') || input.includes('drinking')) {
      lifestyle.alcohol = true;
    }
    
    return lifestyle;
  }

  // Generate chatbot response
  async generateResponse(analysis) {
    let response = {
      message: '',
      recommendations: [],
      urgency: 'low',
      followUp: '',
      type: 'general'
    };

    // Try disease prediction first for symptom-related queries
    if (analysis.symptoms.length > 0 || this.isHealthQuery(analysis.originalInput)) {
      try {
        const diseasePrediction = await diseasePredictionService.processHealthQuery(analysis.originalInput);
        
        if (diseasePrediction.success) {
          response = this.generateDiseasePredictionResponse(diseasePrediction);
        } else if (diseasePrediction.fallback) {
          // Fall back to general symptom response
          response = this.generateSymptomResponse(analysis.symptoms, analysis.healthContext);
        } else {
          response = this.generateSymptomResponse(analysis.symptoms, analysis.healthContext);
        }
      } catch (error) {
        console.error('Disease prediction failed, using fallback:', error);
        response = this.generateSymptomResponse(analysis.symptoms, analysis.healthContext);
      }
    }
    // Handle mental health
    else if (analysis.sentiment.mentalHealthConcerns.length > 0) {
      response = this.generateMentalHealthResponse(analysis.sentiment);
    }
    // Handle general health questions
    else {
      response = this.generateGeneralResponse(analysis);
    }

    return response;
  }

  // Check if the query is health-related
  isHealthQuery(input) {
    const healthKeywords = [
      'symptom', 'pain', 'fever', 'cough', 'headache', 'nausea', 'fatigue',
      'sick', 'ill', 'disease', 'condition', 'problem', 'issue', 'feeling',
      'experiencing', 'suffering', 'having', 'got', 'feel', 'suffering from',
      'experiencing', 'dealing with', 'bothering me', 'worried about'
    ];
    
    const lowerInput = input.toLowerCase();
    return healthKeywords.some(keyword => lowerInput.includes(keyword));
  }

  // Generate response for disease prediction results
  generateDiseasePredictionResponse(prediction) {
    const confidence = (prediction.confidence * 100).toFixed(1);
    
    let urgency = 'low';
    if (prediction.confidence > 0.8) {
      urgency = 'moderate';
    }
    if (prediction.confidence > 0.9) {
      urgency = 'high';
    }

    // Create a more detailed message based on number of symptoms
    let message = '';
    if (prediction.symptoms.length === 1) {
      message = `Based on your symptom (${prediction.symptoms[0]}), I've analyzed your condition using our AI disease prediction model.\n\n`;
    } else if (prediction.symptoms.length <= 3) {
      message = `Based on your symptoms (${prediction.symptoms.join(', ')}), I've analyzed your condition using our AI disease prediction model.\n\n`;
    } else {
      message = `Based on your multiple symptoms (${prediction.symptoms.slice(0, 3).join(', ')} and ${prediction.symptoms.length - 3} more), I've analyzed your condition using our AI disease prediction model.\n\n`;
    }
    
    message += `**Predicted Condition:** ${prediction.disease}\n`;
    message += `**Confidence Level:** ${confidence}%\n`;
    message += `**Symptoms Analyzed:** ${prediction.symptoms.length}\n\n`;
    
    if (prediction.precautions && prediction.precautions.length > 0) {
      message += `**Recommended Precautions:**`;
    }

    // Add follow-up based on confidence and symptom count
    let followUp = 'Please consult with a healthcare professional for proper diagnosis and treatment.';
    if (prediction.symptoms.length >= 5 && prediction.confidence > 0.7) {
      followUp = 'Given the number of symptoms and confidence level, please consult with a healthcare professional promptly for proper diagnosis and treatment.';
    } else if (prediction.symptoms.length >= 3) {
      followUp = 'With multiple symptoms present, it\'s important to consult with a healthcare professional for proper diagnosis and treatment.';
    }

    return {
      message,
      recommendations: prediction.precautions || [],
      urgency,
      followUp,
      type: 'disease_prediction',
      disease: prediction.disease,
      confidence: prediction.confidence,
      symptoms: prediction.symptoms
    };
  }

  generateSymptomResponse(symptoms, healthContext) {
    if (symptoms.length === 0) {
      return {
        message: 'I understand you\'re experiencing health concerns. To help you better, could you please describe your symptoms in more detail?',
        recommendations: [
          'Describe the location and nature of your pain or discomfort',
          'Mention how long you\'ve been experiencing these symptoms',
          'Share any triggers or patterns you\'ve noticed',
          'Let me know about any existing medical conditions'
        ],
        urgency: 'low',
        followUp: 'What specific symptoms are you experiencing?',
        type: 'general_inquiry'
      };
    }

    // Consider all symptoms, not just the first one
    const allRecommendations = new Set();
    let maxUrgency = 'low';
    const symptomNames = [];
    
    // Process all symptoms
    symptoms.forEach(symptom => {
      symptomNames.push(symptom.name);
      symptom.recommendations.forEach(rec => allRecommendations.add(rec));
      
      // Determine highest urgency level
      if (symptom.urgency === 'high' || maxUrgency === 'high') {
        maxUrgency = 'high';
      } else if (symptom.urgency === 'moderate' && maxUrgency !== 'high') {
        maxUrgency = 'moderate';
      }
    });
    
    const recommendations = Array.from(allRecommendations);
    
    // Add personalized recommendations based on context
    if (healthContext.existingConditions.includes('diabetes')) {
      recommendations.push('Monitor your blood sugar levels closely');
    }
    if (healthContext.existingConditions.includes('hypertension')) {
      recommendations.push('Monitor your blood pressure regularly');
    }
    if (healthContext.existingConditions.includes('asthma')) {
      recommendations.push('Keep your inhaler nearby and monitor breathing');
    }
    
    let followUp = 'How are you feeling now?';
    
    if (maxUrgency === 'high') {
      followUp = 'Please monitor your symptoms closely. If they worsen, seek immediate medical attention.';
    } else if (maxUrgency === 'moderate') {
      followUp = 'Please monitor your symptoms. Consider consulting a healthcare provider if symptoms persist or worsen.';
    }

    // Create a more comprehensive message for multiple symptoms
    let message = '';
    if (symptoms.length === 1) {
      message = `I understand you're experiencing ${symptomNames[0]}. Based on your symptom, here are some recommendations:`;
    } else if (symptoms.length === 2) {
      message = `I understand you're experiencing ${symptomNames[0]} and ${symptomNames[1]}. Based on your symptoms, here are some recommendations:`;
    } else {
      message = `I understand you're experiencing multiple symptoms: ${symptomNames.slice(0, -1).join(', ')} and ${symptomNames[symptomNames.length - 1]}. Based on your symptoms, here are some recommendations:`;
    }

    return {
      message,
      recommendations,
      urgency: maxUrgency,
      followUp,
      type: 'symptom',
      symptoms: symptomNames
    };
  }

  generateMentalHealthResponse(sentiment) {
    const concerns = sentiment.mentalHealthConcerns;
    let message = '';
    let recommendations = [];
    
    if (concerns.includes('anxiety')) {
      message = 'I notice you might be feeling anxious. It\'s important to take care of your mental health.';
      recommendations = [
        'Practice deep breathing exercises',
        'Try meditation or mindfulness',
        'Maintain a regular sleep schedule',
        'Consider talking to a mental health professional',
        'Stay connected with friends and family'
      ];
    } else if (concerns.includes('depression')) {
      message = 'I\'m here to support you. If you\'re feeling down, please know that help is available.';
      recommendations = [
        'Reach out to a mental health professional',
        'Stay connected with loved ones',
        'Maintain a daily routine',
        'Get regular exercise',
        'Consider joining a support group'
      ];
    }

    return {
      message,
      recommendations,
      urgency: 'moderate',
      followUp: 'How are you feeling today? Remember, it\'s okay to ask for help.',
      type: 'mental_health'
    };
  }

  generateGeneralResponse(analysis) {
    return {
      message: 'I\'m here to help with your health concerns. Could you please tell me more about what you\'re experiencing?',
      recommendations: [
        'Describe your symptoms in detail',
        'Mention any existing medical conditions',
        'Share any medications you\'re taking',
        'Let me know about your lifestyle habits'
      ],
      urgency: 'low',
      followUp: 'What specific health concern would you like to discuss?',
      type: 'general'
    };
  }

  // Generate diet recommendations
  generateDietRecommendations(healthProfile) {
    const recommendations = [];
    
    if (healthProfile.conditions.includes('diabetes')) {
      recommendations.push(...this.dietRecommendations.diabetes);
    }
    if (healthProfile.conditions.includes('heart_disease')) {
      recommendations.push(...this.dietRecommendations.heart_disease);
    }
    if (healthProfile.weightGoal === 'lose') {
      recommendations.push(...this.dietRecommendations.weight_loss);
    }
    
    if (recommendations.length === 0) {
      recommendations.push(...this.dietRecommendations.general_health);
    }
    
    return recommendations;
  }

  // Analyze health trends
  analyzeHealthTrends(healthData) {
    const trends = {
      symptomFrequency: {},
      moodTrends: [],
      overallHealth: 'stable'
    };
    
    // Analyze symptom patterns
    healthData.symptoms.forEach(entry => {
      if (!trends.symptomFrequency[entry.symptom]) {
        trends.symptomFrequency[entry.symptom] = 0;
      }
      trends.symptomFrequency[entry.symptom]++;
    });
    
    // Analyze mood trends
    const recentMoods = healthData.moodEntries.slice(-7);
    const positiveDays = recentMoods.filter(entry => entry.mood === 'positive').length;
    const negativeDays = recentMoods.filter(entry => entry.mood === 'negative').length;
    
    if (positiveDays > negativeDays) {
      trends.overallHealth = 'improving';
    } else if (negativeDays > positiveDays) {
      trends.overallHealth = 'declining';
    }
    
    return trends;
  }
}

export default new AIService();
