# SmartHealthBot - AI-Powered Healthcare Assistant

SmartHealthBot is an intelligent healthcare chatbot that integrates with a machine learning disease prediction model to provide personalized health advice and symptom analysis.

## Features

### 🤖 AI Chatbot
- Natural language processing for health queries
- Voice input support
- Mental health assessment
- Diet and lifestyle recommendations
- Urgency level detection

### 🏥 Disease Prediction
- **ANN (Artificial Neural Network) Model**: Trained on comprehensive symptom-disease datasets
- **Real-time Analysis**: Instant symptom analysis and disease prediction
- **Precautions & Recommendations**: Personalized health advice based on predicted conditions
- **Confidence Scoring**: AI confidence levels for predictions
- **Symptom Extraction**: Intelligent parsing of natural language symptom descriptions

### 📱 Modern UI
- Material-UI design with responsive layout
- Tabbed interface (Chat + Disease Prediction)
- Real-time chat with typing indicators
- Voice recognition integration
- Mobile-friendly design

## Architecture

```
Frontend (React + Vite)
├── Chat Interface
├── Disease Prediction Tab
└── AI Service Integration

Backend (Python + Flask)
├── ANN Disease Prediction Model
├── Symptom Extraction Engine
├── Precaution Database
└── RESTful API Endpoints
```

## Quick Start

### 1. Start the Backend

```bash
cd backend
# Windows
start_backend.bat

# Linux/Mac
python disease_prediction.py
```

The backend will:
- Load and train the ANN model (first time only)
- Start Flask server on `http://localhost:5000`
- Provide disease prediction API endpoints

### 2. Start the Frontend

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## API Endpoints

### Health Check
- `GET /health` - Service status and model information

### Disease Prediction
- `POST /predict_from_text` - Predict disease from natural language text
- `POST /predict` - Predict disease from symptom list
- `POST /predict_with_precautions` - Predict disease with precaution recommendations

### Data Access
- `GET /symptoms` - Get available symptoms
- `GET /diseases` - Get available diseases

## Disease Prediction Model

### Model Architecture
- **Type**: Artificial Neural Network (ANN)
- **Layers**: 3 dense layers with dropout regularization
- **Input**: Binary symptom vectors (132+ symptoms)
- **Output**: Disease classification (40+ diseases)
- **Accuracy**: 99%+ on test data

### Training Data
- **Symptoms Dataset**: 40+ diseases with associated symptoms
- **Precautions Dataset**: Disease-specific health recommendations
- **Model Persistence**: Trained models saved for quick loading

### Symptom Processing
- Natural language symptom extraction
- Synonym matching and fuzzy search
- Multi-word symptom recognition
- Overlap detection and filtering

## Usage Examples

### Chat Interface
```
User: "I have a headache and fever"
Bot: Analyzes symptoms and provides:
- Disease prediction with confidence
- Recommended precautions
- Urgency assessment
- Follow-up advice
```

### Disease Prediction Tab
1. **Describe Symptoms**: Enter detailed symptom descriptions
2. **AI Analysis**: Get instant disease predictions
3. **View Results**: See confidence levels and precautions
4. **Browse Database**: Explore available conditions and symptoms

## Technical Details

### Frontend Technologies
- React 18 with hooks
- Material-UI components
- Framer Motion animations
- React Router for navigation
- React Hot Toast notifications

### Backend Technologies
- Python 3.8+
- TensorFlow 2.13.0
- Flask web framework
- scikit-learn preprocessing
- Pandas data manipulation

### Machine Learning
- **Framework**: TensorFlow/Keras
- **Architecture**: Sequential ANN
- **Optimization**: Adam optimizer
- **Regularization**: Dropout layers
- **Validation**: 20% test split

## Configuration

### Environment Variables
```bash
# Backend
FLASK_ENV=development
FLASK_DEBUG=True
PORT=5000

# Frontend
VITE_API_URL=http://localhost:5000
```

### Model Parameters
```python
# ANN Configuration
EPOCHS = 28
BATCH_SIZE = 16
LEARNING_RATE = 0.001
DROPOUT_RATE = 0.3
```

## Troubleshooting

### Common Issues

1. **Backend Won't Start**
   - Check Python installation (3.8+ required)
   - Install requirements: `pip install -r requirements.txt`
   - Ensure datasets are in `Datasets/` folder

2. **Model Training Fails**
   - Verify dataset files exist and are readable
   - Check available memory (model requires ~500MB)
   - Ensure TensorFlow is properly installed

3. **Frontend Can't Connect**
   - Verify backend is running on port 5000
   - Check CORS configuration
   - Ensure API endpoints are accessible

### Performance Optimization
- **Model Loading**: First run trains model, subsequent runs load saved model
- **Caching**: Symptom database cached in memory
- **Batch Processing**: Efficient symptom vector processing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

**Medical Disclaimer**: This application is for educational and informational purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of qualified healthcare providers for medical concerns.

The disease predictions are based on machine learning models and should not be considered definitive medical diagnoses. Always consult with healthcare professionals for proper medical evaluation and treatment.
