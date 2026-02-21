import requests
import json

# Test the confidence range
test_cases = [
    "I am suffering from fever, motions and vomits",
    "I have headache and fever",
    "I feel nausea and stomach pain",
    "I have skin rash and itching"
]

for i, text in enumerate(test_cases, 1):
    response = requests.post('http://localhost:5000/predict_from_text', json={'text': text})
    result = response.json()
    confidence = round(result['confidence'] * 100, 1)
    disease = result.get('disease', 'Unknown')
    print(f"Test {i}: {confidence}% confidence for '{disease}'")
    print(f"  Text: {text}")
    print(f"  Symptoms: {result.get('extracted_symptoms', [])}")
    print()
