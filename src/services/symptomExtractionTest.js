// Test file for symptom extraction logic
// This can be run in the browser console to test symptom extraction

import diseasePredictionService from './diseasePredictionService.js';

// Mock symptoms database for testing
const mockSymptoms = [
  'fever',
  'headache',
  'cough',
  'fatigue',
  'nausea',
  'vomiting',
  'diarrhea',
  'chest pain',
  'shortness of breath',
  'muscle pain',
  'joint pain',
  'back pain',
  'abdominal pain',
  'loss of appetite',
  'insomnia',
  'anxiety',
  'depression',
  'dizziness',
  'constipation',
  'high fever',
  'low fever',
  'dry cough',
  'wet cough',
  'migraine',
  'stomach ache',
  'belly pain'
];

// Test cases
const testCases = [
  {
    input: "I have a headache and fever",
    expectedSymptoms: ['headache', 'fever'],
    description: "Basic two symptoms"
  },
  {
    input: "I'm experiencing muscle pain, fatigue, and nausea",
    expectedSymptoms: ['muscle pain', 'fatigue', 'nausea'],
    description: "Three symptoms with 'experiencing'"
  },
  {
    input: "My chest hurts and I can't breathe properly",
    expectedSymptoms: ['chest pain', 'shortness of breath'],
    description: "Compound symptoms with variations"
  },
  {
    input: "I feel sick to my stomach and have been throwing up",
    expectedSymptoms: ['nausea', 'vomiting'],
    description: "Synonyms and variations"
  },
  {
    input: "I have a persistent cough, high temperature, and feel very tired",
    expectedSymptoms: ['cough', 'high fever', 'fatigue'],
    description: "Multiple symptoms with descriptions"
  },
  {
    input: "My back is killing me and I can't sleep at all",
    expectedSymptoms: ['back pain', 'insomnia'],
    description: "Colloquial expressions"
  }
];

// Test function
function testSymptomExtraction() {
  console.log('🧪 Testing Symptom Extraction Logic');
  console.log('=====================================\n');

  let passedTests = 0;
  let totalTests = testCases.length;

  testCases.forEach((testCase, index) => {
    console.log(`Test ${index + 1}: ${testCase.description}`);
    console.log(`Input: "${testCase.input}"`);
    
    // Test the extraction
    const extractedSymptoms = diseasePredictionService.extractSymptomsFromText(
      testCase.input, 
      mockSymptoms
    );
    
    console.log(`Extracted: [${extractedSymptoms.join(', ')}]`);
    console.log(`Expected: [${testCase.expectedSymptoms.join(', ')}]`);
    
    // Check if all expected symptoms were found
    const allFound = testCase.expectedSymptoms.every(symptom => 
      extractedSymptoms.includes(symptom)
    );
    
    if (allFound) {
      console.log('✅ PASS - All expected symptoms found');
      passedTests++;
    } else {
      console.log('❌ FAIL - Missing expected symptoms');
      const missing = testCase.expectedSymptoms.filter(symptom => 
        !extractedSymptoms.includes(symptom)
      );
      console.log(`Missing: [${missing.join(', ')}]`);
    }
    
    console.log(`Symptoms found: ${extractedSymptoms.length}`);
    console.log('---\n');
  });

  console.log(`📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! Symptom extraction is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the extraction logic.');
  }
}

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.testSymptomExtraction = testSymptomExtraction;
  window.mockSymptoms = mockSymptoms;
  console.log('Test functions loaded. Run testSymptomExtraction() to test.');
}

export { testSymptomExtraction, mockSymptoms };
