#!/usr/bin/env python3
"""
Test script for SmartHealthBot Disease Prediction API
Run this script to test if the backend is working correctly
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_health():
    """Test the health check endpoint"""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed!")
            print(f"   Status: {data.get('status')}")
            print(f"   Model loaded: {data.get('model_loaded')}")
            print(f"   Symptoms count: {data.get('symptoms_count')}")
            return True
        else:
            print(f"❌ Health check failed with status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to backend. Is it running?")
        return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False

def test_symptoms():
    """Test the symptoms endpoint"""
    print("\n🔍 Testing symptoms endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/symptoms")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Symptoms endpoint working!")
            print(f"   Total symptoms: {data.get('count', 0)}")
            if data.get('symptoms'):
                print(f"   Sample symptoms: {', '.join(data['symptoms'][:5])}")
            return True
        else:
            print(f"❌ Symptoms endpoint failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Symptoms test error: {e}")
        return False

def test_diseases():
    """Test the diseases endpoint"""
    print("\n🔍 Testing diseases endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/diseases")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Diseases endpoint working!")
            print(f"   Total diseases: {data.get('count', 0)}")
            if data.get('diseases'):
                print(f"   Sample diseases: {', '.join(data['diseases'][:5])}")
            return True
        else:
            print(f"❌ Diseases endpoint failed with status {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Diseases test error: {e}")
        return False

def test_prediction():
    """Test the disease prediction endpoint"""
    print("\n🔍 Testing disease prediction...")
    
    test_cases = [
        "I have a headache and fever",
        "I'm experiencing muscle pain and fatigue",
        "I have a cough and sore throat"
    ]
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n   Test case {i}: '{test_case}'")
        try:
            response = requests.post(
                f"{BASE_URL}/predict_from_text",
                json={"text": test_case},
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Prediction successful!")
                print(f"      Disease: {data.get('disease', 'Unknown')}")
                print(f"      Confidence: {(data.get('confidence', 0) * 100):.1f}%")
                print(f"      Symptoms: {', '.join(data.get('extracted_symptoms', []))}")
                
                if data.get('precautions'):
                    print(f"      Precautions: {len(data['precautions'])} found")
            else:
                error_data = response.json()
                print(f"   ❌ Prediction failed: {error_data.get('error', 'Unknown error')}")
                
        except Exception as e:
            print(f"   ❌ Prediction test error: {e}")

def test_legacy_prediction():
    """Test the legacy prediction endpoint"""
    print("\n🔍 Testing legacy prediction endpoint...")
    
    test_symptoms = ["headache", "fever"]
    try:
        response = requests.post(
            f"{BASE_URL}/predict_with_precautions",
            json={"symptoms": test_symptoms},
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Legacy prediction working!")
            print(f"   Disease: {data.get('disease', 'Unknown')}")
            print(f"   Confidence: {(data.get('confidence', 0) * 100):.1f}%")
            print(f"   Precautions: {len(data.get('precautions', []))} found")
        else:
            error_data = response.json()
            print(f"❌ Legacy prediction failed: {error_data.get('error', 'Unknown error')}")
            
    except Exception as e:
        print(f"❌ Legacy prediction test error: {e}")

def main():
    """Run all tests"""
    print("🚀 SmartHealthBot API Test Suite")
    print("=" * 50)
    
    # Wait a moment for backend to be ready
    print("⏳ Waiting for backend to be ready...")
    time.sleep(2)
    
    tests = [
        test_health,
        test_symptoms,
        test_diseases,
        test_prediction,
        test_legacy_prediction
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        try:
            if test():
                passed += 1
        except Exception as e:
            print(f"❌ Test {test.__name__} crashed: {e}")
    
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! Backend is working correctly.")
    else:
        print("⚠️  Some tests failed. Check the backend logs for issues.")
    
    print("\n💡 Tips:")
    print("   - Make sure the backend is running (python disease_prediction.py)")
    print("   - Check that datasets are in the Datasets/ folder")
    print("   - Verify Python dependencies are installed")
    print("   - Check the backend console for error messages")

if __name__ == "__main__":
    main()
