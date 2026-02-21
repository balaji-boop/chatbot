import pandas as pd
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
import pickle
import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

class DiseasePredictor:
    def __init__(self):
        self.model = None
        self.encoder = None
        self.symptom_index = None
        self.all_symptoms = None
        self.precautions_df = None
        self.disease_symptoms_df = None
        self.model_path = "models/disease_model.h5"
        self.encoder_path = "models/encoder.pkl"
        self.symptom_index_path = "models/symptom_index.json"
        
    def clean_csv_data(self, file_path):
        """Clean CSV data by fixing malformed rows"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                lines = file.readlines()
            
            # Expected number of columns (Disease + 17 symptoms)
            expected_columns = 18
            
            cleaned_lines = []
            for i, line in enumerate(lines):
                # Count commas to determine number of fields
                field_count = line.count(',') + 1
                if field_count == expected_columns:
                    cleaned_lines.append(line)
                elif field_count > expected_columns:
                    # Split by comma and take only the first 18 fields
                    fields = line.strip().split(',')
                    if len(fields) >= expected_columns:
                        cleaned_line = ','.join(fields[:expected_columns]) + '\n'
                        cleaned_lines.append(cleaned_line)
                        print(f"Fixed line {i+1}: Removed {field_count - expected_columns} extra fields")
                else:
                    # Skip lines with too few fields
                    print(f"Skipped line {i+1}: Only {field_count} fields")
            
            # Write cleaned data to a temporary file
            temp_file = file_path.replace('.csv', '_cleaned.csv')
            with open(temp_file, 'w', encoding='utf-8') as file:
                file.writelines(cleaned_lines)
            
            return temp_file
        except Exception as e:
            print(f"Error cleaning CSV: {e}")
            return file_path

    def load_data(self):
        """Load the datasets"""
        try:
            # Create models directory if it doesn't exist
            os.makedirs("models", exist_ok=True)
            os.makedirs("Datasets", exist_ok=True)
            
            # Load disease symptoms dataset with error handling
            try:
                self.disease_symptoms_df = pd.read_csv("Datasets/DiseaseAndSymptoms(without_underscore).csv")
                print("CSV loaded successfully")
            except pd.errors.ParserError as e:
                print(f"CSV parsing error: {e}")
                print("Cleaning CSV file...")
                # Clean the CSV file
                cleaned_file = self.clean_csv_data("Datasets/DiseaseAndSymptoms(without_underscore).csv")
                self.disease_symptoms_df = pd.read_csv(cleaned_file)
                print("CSV loaded after cleaning")
            except Exception as e:
                print(f"Unexpected error loading CSV: {e}")
                # Try with different parameters
                try:
                    self.disease_symptoms_df = pd.read_csv("Datasets/DiseaseAndSymptoms(without_underscore).csv", 
                                                         on_bad_lines='skip', 
                                                         engine='python')
                    print("CSV loaded with error handling")
                except Exception as e2:
                    print(f"Failed to load CSV even with error handling: {e2}")
                    return False
            
            # Load precautions dataset
            self.precautions_df = pd.read_csv("Datasets/Disease precaution.csv")
            self.precautions_df = self.precautions_df.fillna("Consult a doctor")
            
            print("Data loaded successfully")
            return True
        except Exception as e:
            print(f"Error loading data: {e}")
            return False
    
    def prepare_model(self):
        """Prepare and train the ANN model"""
        try:
            # Check if data is loaded
            if self.disease_symptoms_df is None or self.disease_symptoms_df.empty:
                print("No data available for model training")
                return False
                
            print(f"Loaded {len(self.disease_symptoms_df)} disease records")
            
            # Collect all unique symptoms
            symptom_cols = self.disease_symptoms_df.columns[1:]  # Assuming first col is "Disease"
            all_symptoms = set()

            for col in symptom_cols:
                all_symptoms.update(self.disease_symptoms_df[col].dropna().apply(lambda x: x.strip().lower()).unique())

            self.all_symptoms = sorted(list(all_symptoms))
            self.symptom_index = {s: i for i, s in enumerate(self.all_symptoms)}

            # Build binary matrix
            X = []
            y = []

            for _, row in self.disease_symptoms_df.iterrows():
                symptom_vector = np.zeros(len(self.all_symptoms))
                for col in symptom_cols:
                    if pd.notna(row[col]):
                        symptom = row[col].strip().lower()
                        if symptom in self.symptom_index:
                            symptom_vector[self.symptom_index[symptom]] = 1
                X.append(symptom_vector)
                y.append(row["Disease"])

            X = np.array(X)

            # Encode disease labels
            self.encoder = LabelEncoder()
            y = self.encoder.fit_transform(y)

            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )

            # Build and train model
            self.model = Sequential([
                Dense(128, activation="relu", input_shape=(X_train.shape[1],)),
                Dropout(0.3),
                Dense(64, activation="relu"),
                Dropout(0.3),
                Dense(len(self.encoder.classes_), activation="softmax")
            ])

            self.model.compile(
                optimizer="adam", 
                loss="sparse_categorical_crossentropy", 
                metrics=["accuracy"]
            )

            # Train model
            history = self.model.fit(
                X_train, y_train, 
                epochs=28, 
                batch_size=16, 
                validation_split=0.2,
                verbose=0
            )
            
            # Evaluate model
            loss, acc = self.model.evaluate(X_test, y_test, verbose=0)
            print(f"Model trained successfully. Test Accuracy: {acc:.2f}")
            
            # Save model and components
            self.save_model()
            
            return True
            
        except Exception as e:
            print(f"Error preparing model: {e}")
            return False
    
    def save_model(self):
        """Save the trained model and components"""
        try:
            # Save model
            self.model.save(self.model_path)
            
            # Save encoder
            with open(self.encoder_path, 'wb') as f:
                pickle.dump(self.encoder, f)
            
            # Save symptom index
            with open(self.symptom_index_path, 'w') as f:
                json.dump(self.symptom_index, f)
            
            print("Model and components saved successfully")
            
        except Exception as e:
            print(f"Error saving model: {e}")
    
    def load_model(self):
        """Load the saved model and components"""
        try:
            if (os.path.exists(self.model_path) and 
                os.path.exists(self.encoder_path) and 
                os.path.exists(self.symptom_index_path)):
                
                # Load model
                self.model = tf.keras.models.load_model(self.model_path)
                
                # Load encoder
                with open(self.encoder_path, 'rb') as f:
                    self.encoder = pickle.load(f)
                
                # Load symptom index
                with open(self.symptom_index_path, 'r') as f:
                    self.symptom_index = json.load(f)
                
                # Reconstruct all_symptoms from symptom_index
                self.all_symptoms = sorted(list(self.symptom_index.keys()))
                
                print("Model and components loaded successfully")
                return True
            else:
                return False
                
        except Exception as e:
            print(f"Error loading model: {e}")
            return False
    
    def predict_disease(self, symptoms_input):
        """Predict disease based on symptoms"""
        try:
            if self.model is None:
                return {"error": "Model not trained"}
            
            # Clean input symptoms
            symptoms_input = [s.strip().lower() for s in symptoms_input]

            # Create binary vector
            symptom_vector = np.zeros(len(self.symptom_index))
            for s in symptoms_input:
                if s in self.symptom_index:
                    symptom_vector[self.symptom_index[s]] = 1

            # Reshape for ANN input
            symptom_vector = symptom_vector.reshape(1, -1)

            # Predict
            pred = self.model.predict(symptom_vector, verbose=0)
            predicted_disease = self.encoder.inverse_transform([pred.argmax()])[0]
            
            # Get confidence score
            confidence = float(np.max(pred))
            
            return {
                "disease": predicted_disease,
                "confidence": confidence,
                "symptoms_used": symptoms_input
            }
            
        except Exception as e:
            return {"error": f"Prediction error: {str(e)}"}
    
    def get_precautions(self, disease):
        """Get precautions for a specific disease"""
        try:
            if self.precautions_df is None:
                return {"error": "Precautions data not loaded"}
            
            precautions = self.precautions_df.loc[
                self.precautions_df['Disease'] == disease
            ].drop('Disease', axis=1).values.flatten()
            
            # Clean precautions
            precautions = [p for p in precautions if isinstance(p, str) and p.strip()]
            
            return {
                "disease": disease,
                "precautions": precautions
            }
            
        except Exception as e:
            return {"error": f"Error getting precautions: {str(e)}"}
    
    def predict_with_precautions(self, symptoms_input):
        """Predict disease and return precautions"""
        try:
            # Predict disease
            prediction = self.predict_disease(symptoms_input)
            if "error" in prediction:
                return prediction
            
            disease = prediction["disease"]
            
            # Get precautions
            precautions_data = self.get_precautions(disease)
            if "error" in precautions_data:
                return {**prediction, "precautions": []}
            
            return {
                **prediction,
                "precautions": precautions_data["precautions"]
            }
            
        except Exception as e:
            return {"error": f"Error in prediction with precautions: {str(e)}"}
    
    def extract_symptoms_from_text(self, text):
        """Extract symptoms from natural language text"""
        try:
            if not self.all_symptoms:
                return []
            
            # Clean and normalize text
            text = text.lower().strip()
            
            # Extract symptoms that appear in the text
            found_symptoms = []
            for symptom in self.all_symptoms:
                if symptom in text:
                    found_symptoms.append(symptom)
            
            # Sort by length (longer symptoms first to avoid partial matches)
            found_symptoms.sort(key=len, reverse=True)
            
            # Remove overlapping symptoms (keep longer ones)
            filtered_symptoms = []
            for symptom in found_symptoms:
                is_overlapping = False
                for existing in filtered_symptoms:
                    if symptom in existing or existing in symptom:
                        is_overlapping = True
                        break
                if not is_overlapping:
                    filtered_symptoms.append(symptom)
            
            return filtered_symptoms[:10]  # Limit to 10 symptoms
            
        except Exception as e:
            print(f"Error extracting symptoms: {e}")
            return []

# Initialize predictor
predictor = DiseasePredictor()

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy", 
        "message": "Disease prediction service is running",
        "model_loaded": predictor.model is not None,
        "symptoms_count": len(predictor.all_symptoms) if predictor.all_symptoms else 0
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        symptoms = data.get('symptoms', [])
        
        if not symptoms:
            return jsonify({"error": "No symptoms provided"}), 400
        
        result = predictor.predict_disease(symptoms)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/predict_with_precautions', methods=['POST'])
def predict_with_precautions():
    try:
        data = request.get_json()
        symptoms = data.get('symptoms', [])
        
        if not symptoms:
            return jsonify({"error": "No symptoms provided"}), 400
        
        result = predictor.predict_with_precautions(symptoms)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/predict_from_text', methods=['POST'])
def predict_from_text():
    """New endpoint to predict disease from natural language text"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400
        
        # Extract symptoms from text
        symptoms = predictor.extract_symptoms_from_text(text)
        
        if not symptoms:
            return jsonify({
                "error": "No recognizable symptoms found in the text",
                "suggestions": "Try describing your symptoms more specifically (e.g., 'headache', 'fever', 'cough')"
            }), 400
        
        # Predict disease with precautions
        result = predictor.predict_with_precautions(symptoms)
        
        # Add extracted symptoms to result
        result["extracted_symptoms"] = symptoms
        result["symptoms_count"] = len(symptoms)
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/symptoms', methods=['GET'])
def get_symptoms():
    try:
        if predictor.all_symptoms:
            return jsonify({
                "symptoms": predictor.all_symptoms,
                "count": len(predictor.all_symptoms)
            })
        else:
            return jsonify({"error": "Symptoms not loaded"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/diseases', methods=['GET'])
def get_diseases():
    """Get list of all diseases the model can predict"""
    try:
        if predictor.encoder:
            diseases = predictor.encoder.classes_.tolist()
            return jsonify({
                "diseases": diseases,
                "count": len(diseases)
            })
        else:
            return jsonify({"error": "Model not loaded"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    # Try to load existing model first
    print("Attempting to load existing model...")
    if not predictor.load_model():
        print("No existing model found. Loading data and training new model...")
        if predictor.load_data():
            print("Training model...")
            if predictor.prepare_model():
                print("Model ready! Starting Flask server...")
            else:
                print("Failed to train model")
        else:
            print("Failed to load data")
    else:
        print("Model loaded successfully!")
    
    print("Starting Flask server...")
    app.run(host='0.0.0.0', port=5000, debug=True)
