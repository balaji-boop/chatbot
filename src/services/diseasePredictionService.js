// Disease Prediction Service
// Integrates with the Python backend ANN model

class DiseasePredictionService {
  constructor() {
    this.baseURL = 'http://localhost:5000';
  }

  // Check if the backend service is healthy
  async checkHealth() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Backend service not available:', error);
      return { status: 'unhealthy', error: error.message };
    }
  }

  // Predict disease based on symptoms
  async predictDisease(symptoms) {
    try {
      const response = await fetch(`${this.baseURL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptoms }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error predicting disease:', error);
      return { error: error.message };
    }
  }

  // Predict disease with precautions
  async predictWithPrecautions(symptoms) {
    try {
      const response = await fetch(`${this.baseURL}/predict_with_precautions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptoms }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error predicting disease with precautions:', error);
      return { error: error.message };
    }
  }

  // New method: Predict disease from natural language text
  async predictFromText(text) {
    try {
      const response = await fetch(`${this.baseURL}/predict_from_text`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error predicting disease from text:', error);
      return { error: error.message };
    }
  }

  // Get available symptoms
  async getAvailableSymptoms() {
    try {
      const response = await fetch(`${this.baseURL}/symptoms`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Log symptom database info for debugging
      if (data.symptoms) {
        console.log('Symptom Database Info:');
        console.log('- Total symptoms available:', data.symptoms.length);
        console.log('- Sample symptoms:', data.symptoms.slice(0, 10));
        console.log('- Symptom types:', this.analyzeSymptomTypes(data.symptoms));
      }

      return data;
    } catch (error) {
      console.error('Error getting symptoms:', error);
      return { error: error.message };
    }
  }

  // Get available diseases
  async getAvailableDiseases() {
    try {
      const response = await fetch(`${this.baseURL}/diseases`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error getting diseases:', error);
      return { error: error.message };
    }
  }

  // Analyze symptom types for debugging
  analyzeSymptomTypes(symptoms) {
    const types = {
      singleWord: 0,
      multiWord: 0,
      withNumbers: 0,
      commonSymptoms: 0
    };

    const commonSymptomWords = ['pain', 'fever', 'cough', 'headache', 'nausea', 'fatigue', 'vomiting', 'diarrhea'];

    symptoms.forEach(symptom => {
      const words = symptom.split(/\s+/);
      if (words.length === 1) types.singleWord++;
      else types.multiWord++;
      
      if (/\d/.test(symptom)) types.withNumbers++;
      
      if (commonSymptomWords.some(word => symptom.toLowerCase().includes(word))) {
        types.commonSymptoms++;
      }
    });

    return types;
  }

  // Extract symptoms from user input text
  extractSymptomsFromText(inputText, availableSymptoms) {
    if (!availableSymptoms || availableSymptoms.error) {
      return [];
    }

    // Common symptom synonyms and variations
    const symptomSynonyms = {
      'fever': ['high fever', 'low fever', 'temperature', 'hot', 'burning up'],
      'headache': ['head pain', 'migraine', 'head ache', 'head hurting'],
      'cough': ['coughing', 'dry cough', 'wet cough', 'hacking cough'],
      'fatigue': ['tired', 'exhausted', 'weak', 'lethargic', 'run down'],
      'nausea': ['sick to stomach', 'queasy', 'upset stomach', 'stomach upset'],
      'vomiting': ['throwing up', 'puking', 'sick', 'nauseous'],
      'diarrhea': ['loose stools', 'watery stools', 'stomach upset'],
      'constipation': ['can\'t go', 'blocked', 'hard stools'],
      'chest pain': ['chest hurting', 'chest discomfort', 'chest tightness'],
      'shortness of breath': ['breathing difficulty', 'can\'t breathe', 'breathless'],
      'dizziness': ['dizzy', 'lightheaded', 'woozy', 'unsteady'],
      'joint pain': ['joint hurting', 'joint stiffness', 'joint ache'],
      'muscle pain': ['muscle ache', 'muscle soreness', 'muscle hurting'],
      'back pain': ['back hurting', 'back ache', 'back soreness'],
      'abdominal pain': ['stomach pain', 'belly pain', 'tummy pain', 'stomach ache'],
      'loss of appetite': ['not hungry', 'no appetite', 'don\'t want to eat'],
      'insomnia': ['can\'t sleep', 'sleepless', 'awake', 'trouble sleeping'],
      'anxiety': ['worried', 'nervous', 'anxious', 'stressed', 'tense'],
      'depression': ['sad', 'down', 'hopeless', 'empty', 'worthless']
    };

    // Expand input with synonyms for better symptom detection
    let expandedInput = inputText;
    for (const [baseSymptom, synonyms] of Object.entries(symptomSynonyms)) {
      for (const synonym of synonyms) {
        if (inputText.toLowerCase().includes(synonym)) {
          expandedInput += ' ' + baseSymptom;
        }
      }
    }

    // Preprocess input text - remove punctuation and normalize
    let processedInput = expandedInput.toLowerCase()
      .replace(/[^\w\s]/g, ' ') // Remove punctuation
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();

    const extractedSymptoms = [];
    const foundSymptomIndices = new Set(); // Track which symptoms we've found

    // First pass: Look for exact symptom matches
    for (let i = 0; i < availableSymptoms.length; i++) {
      const symptom = availableSymptoms[i];
      const lowerSymptom = symptom.toLowerCase();
      
      if (processedInput.includes(lowerSymptom)) {
        extractedSymptoms.push(symptom);
        foundSymptomIndices.add(i);
      }
    }

    // Second pass: Look for partial matches with multi-word symptoms
    for (let i = 0; i < availableSymptoms.length; i++) {
      if (foundSymptomIndices.has(i)) continue; // Skip already found symptoms
      
      const symptom = availableSymptoms[i];
      const lowerSymptom = symptom.toLowerCase();
      const symptomWords = lowerSymptom.split(/\s+/);
      
      // Only consider symptoms with multiple words for partial matching
      if (symptomWords.length > 1) {
        // Check if majority of words from the symptom appear in the input
        const matchingWords = symptomWords.filter(word => 
          processedInput.includes(word) && word.length > 2 // Only consider words longer than 2 chars
        );
        
        if (matchingWords.length >= Math.ceil(symptomWords.length * 0.6)) { // 60% threshold
          extractedSymptoms.push(symptom);
          foundSymptomIndices.add(i);
        }
      }
    }

    // Third pass: Look for single-word symptom matches
    for (let i = 0; i < availableSymptoms.length; i++) {
      if (foundSymptomIndices.has(i)) continue;
      
      const symptom = availableSymptoms[i];
      const lowerSymptom = symptom.toLowerCase();
      
      // For single-word symptoms, check if they appear as whole words
      if (lowerSymptom.split(/\s+/).length === 1) {
        const wordBoundaryRegex = new RegExp(`\\b${lowerSymptom}\\b`, 'i');
        if (wordBoundaryRegex.test(inputText)) {
          extractedSymptoms.push(symptom);
          foundSymptomIndices.add(i);
        }
      }
    }

    // Fourth pass: Look for compound symptoms (e.g., "chest pain" when user says "my chest hurts")
    for (let i = 0; i < availableSymptoms.length; i++) {
      if (foundSymptomIndices.has(i)) continue;
      
      const symptom = availableSymptoms[i];
      const lowerSymptom = symptom.toLowerCase();
      
      // Check for compound symptoms with common variations
      if (lowerSymptom.includes('pain') || lowerSymptom.includes('ache') || lowerSymptom.includes('discomfort')) {
        const baseWords = lowerSymptom.replace(/\b(pain|ache|discomfort)\b/, '').trim();
        if (baseWords && processedInput.includes(baseWords)) {
          extractedSymptoms.push(symptom);
          foundSymptomIndices.add(i);
        }
      }
    }

    // Remove duplicates and sort by relevance (exact matches first)
    const uniqueSymptoms = [...new Set(extractedSymptoms)];
    
    // Sort symptoms: exact matches first, then by length (shorter symptoms first)
    uniqueSymptoms.sort((a, b) => {
      const aExact = processedInput.includes(a.toLowerCase());
      const bExact = processedInput.includes(b.toLowerCase());
      
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      
      return a.length - b.length;
    });

    return uniqueSymptoms.slice(0, 10); // Allow up to 10 symptoms for comprehensive prediction
  }

  // Process user query for disease prediction
  async processHealthQuery(userQuery) {
    try {
      // First check if backend is available
      const health = await this.checkHealth();
      if (health.status !== 'healthy') {
        return {
          error: 'Disease prediction service is currently unavailable',
          fallback: true
        };
      }

      // Use the new text-based prediction endpoint
      const prediction = await this.predictFromText(userQuery);
      
      if (prediction.error) {
        return {
          error: prediction.error,
          fallback: true
        };
      }

      return {
        success: true,
        disease: prediction.disease,
        confidence: prediction.confidence,
        symptoms: prediction.extracted_symptoms || prediction.matched_symptoms || [],
        symptomsCount: prediction.symptoms_count || prediction.matched_symptoms?.length || 0,
        precautions: prediction.precautions || [],
        message: `Successfully extracted ${prediction.symptoms_count || prediction.matched_symptoms?.length || 0} symptoms and predicted disease with ${(prediction.confidence * 100).toFixed(1)}% confidence.`
      };

    } catch (error) {
      console.error('Error processing health query:', error);
      return {
        error: 'An unexpected error occurred while processing your query',
        fallback: true
      };
    }
  }

  // Legacy method for backward compatibility
  async processHealthQueryLegacy(userQuery) {
    try {
      // First check if backend is available
      const health = await this.checkHealth();
      if (health.status !== 'healthy') {
        return {
          error: 'Disease prediction service is currently unavailable',
          fallback: true
        };
      }

      // Get available symptoms
      const symptomsData = await this.getAvailableSymptoms();
      if (symptomsData.error) {
        return {
          error: 'Unable to load symptoms database',
          fallback: true
        };
      }

      // Extract symptoms from user query
      const extractedSymptoms = this.extractSymptomsFromText(
        userQuery, 
        symptomsData.symptoms
      );

      // Log symptom extraction for debugging
      console.log('User Query:', userQuery);
      console.log('Available Symptoms Count:', symptomsData.symptoms.length);
      console.log('Extracted Symptoms:', extractedSymptoms);
      console.log('Extracted Symptoms Count:', extractedSymptoms.length);

      if (extractedSymptoms.length === 0) {
        return {
          error: 'No recognizable symptoms found in your query. Please describe your symptoms more specifically.',
          fallback: true
        };
      }

      // Predict disease with precautions
      const prediction = await this.predictWithPrecautions(extractedSymptoms);
      
      if (prediction.error) {
        return {
          error: `Prediction failed: ${prediction.error}`,
          fallback: true
        };
      }

      return {
        success: true,
        disease: prediction.disease,
        confidence: prediction.confidence,
        symptoms: extractedSymptoms,
        symptomsCount: extractedSymptoms.length,
        precautions: prediction.precautions || [],
        message: `Successfully extracted ${extractedSymptoms.length} symptoms and predicted disease with ${(prediction.confidence * 100).toFixed(1)}% confidence.`
      };

    } catch (error) {
      console.error('Error processing health query:', error);
      return {
        error: 'An unexpected error occurred while processing your query',
        fallback: true
      };
    }
  }
}

export default new DiseasePredictionService();
