import pandas as pd
import json
import os

def parse_disease_symptoms_csv():
    """Parse the disease symptoms CSV and convert to JSON database"""
    try:
        # Read the CSV file with error handling
        df = pd.read_csv("Datasets/DiseaseAndSymptoms(without_underscore).csv", on_bad_lines='skip')
        
        # Create disease-symptom mapping
        disease_symptoms = {}
        
        for _, row in df.iterrows():
            disease = row['Disease']
            symptoms = []
            
            # Extract all symptoms for this disease
            for col in df.columns[1:]:  # Skip the Disease column
                if pd.notna(row[col]) and str(row[col]).strip() and str(row[col]).strip().lower() != 'nan':
                    symptoms.append(str(row[col]).strip().lower())
            
            disease_symptoms[disease] = symptoms
        
        # Save to JSON file
        with open('disease_symptoms_db.json', 'w', encoding='utf-8') as f:
            json.dump(disease_symptoms, f, indent=2, ensure_ascii=False)
        
        print(f"Successfully parsed {len(disease_symptoms)} diseases")
        return disease_symptoms
        
    except Exception as e:
        print(f"Error parsing CSV: {e}")
        return None

def parse_precautions_csv():
    """Parse the precautions CSV and convert to JSON database"""
    try:
        # Read the CSV file
        df = pd.read_csv("Datasets/Disease precaution.csv")
        
        # Create disease-precautions mapping
        disease_precautions = {}
        
        for _, row in df.iterrows():
            disease = row['Disease']
            precautions = []
            
            # Extract all precautions for this disease
            for col in df.columns[1:]:  # Skip the Disease column
                if pd.notna(row[col]) and str(row[col]).strip() and str(row[col]).strip().lower() != 'nan':
                    precautions.append(str(row[col]).strip())
            
            disease_precautions[disease] = precautions
        
        # Save to JSON file
        with open('disease_precautions_db.json', 'w', encoding='utf-8') as f:
            json.dump(disease_precautions, f, indent=2, ensure_ascii=False)
        
        print(f"Successfully parsed {len(disease_precautions)} disease precautions")
        return disease_precautions
        
    except Exception as e:
        print(f"Error parsing precautions CSV: {e}")
        return None

def create_symptom_index():
    """Create a symptom index for faster lookup"""
    try:
        # Load disease symptoms
        with open('disease_symptoms_db.json', 'r', encoding='utf-8') as f:
            disease_symptoms = json.load(f)
        
        # Create symptom to diseases mapping
        symptom_diseases = {}
        
        for disease, symptoms in disease_symptoms.items():
            for symptom in symptoms:
                if symptom not in symptom_diseases:
                    symptom_diseases[symptom] = []
                symptom_diseases[symptom].append(disease)
        
        # Save symptom index
        with open('symptom_index_db.json', 'w', encoding='utf-8') as f:
            json.dump(symptom_diseases, f, indent=2, ensure_ascii=False)
        
        print(f"Successfully created symptom index with {len(symptom_diseases)} symptoms")
        return symptom_diseases
        
    except Exception as e:
        print(f"Error creating symptom index: {e}")
        return None

if __name__ == "__main__":
    print("Parsing CSV files and creating database...")
    
    # Parse disease symptoms
    disease_symptoms = parse_disease_symptoms_csv()
    
    # Parse precautions
    disease_precautions = parse_precautions_csv()
    
    # Create symptom index
    symptom_index = create_symptom_index()
    
    print("Database creation completed!")
