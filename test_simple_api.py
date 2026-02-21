#!/usr/bin/env python3

import requests
import json
import time

def test_api():
    base_url = "http://localhost:5000"
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health", timeout=5)
        print("Health check:", response.json())
    except Exception as e:
        print(f"Health check failed: {e}")
        return False
    
    # Test disease prediction
    test_cases = [
        "I am suffering from fever, motions and vomits",
        "I have headache and high fever",
        "I feel muscle pain and chills",
        "I have skin rash and itching"
    ]
    
    for text in test_cases:
        try:
            payload = {"text": text}
            response = requests.post(
                f"{base_url}/predict_from_text",
                json=payload,
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                print(f"\nText: {text}")
                print(f"Predicted Disease: {result.get('disease', 'N/A')}")
                print(f"Confidence: {result.get('confidence', 0):.2f}")
                print(f"Matched Symptoms: {result.get('matched_symptoms', [])}")
                print(f"Precautions: {result.get('precautions', [])}")
            else:
                print(f"\nError for '{text}': {response.status_code} - {response.text}")
                
        except Exception as e:
            print(f"Error testing '{text}': {e}")
    
    return True

if __name__ == "__main__":
    print("Testing Simple Disease Prediction API...")
    test_api()

