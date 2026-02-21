# Setup Guide for SmartHealthBot Disease Prediction

This guide will help you set up the complete SmartHealthBot with AI disease prediction capabilities.

## Prerequisites

- **Node.js** (v16 or higher)
- **Python** (v3.8 or higher)
- **pip** (Python package manager)
- **Git** (for cloning the repository)

## Step 1: Clone and Setup Frontend

```bash
# Clone the repository (if not already done)
git clone <your-repo-url>
cd chatbot

# Install frontend dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Step 2: Setup Python Backend

```bash
# Navigate to backend directory
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install required packages
pip install -r requirements.txt
```

## Step 3: Prepare Datasets

1. **Create the Datasets folder:**
   ```bash
   mkdir Datasets
   ```

2. **Place your CSV files:**
   - Copy `DiseaseAndSymptoms(without_underscore).csv` to `backend/Datasets/`
   - Copy `Disease precaution.csv` to `backend/Datasets/`

3. **Verify file structure:**
   ```
   backend/
   ├── Datasets/
   │   ├── DiseaseAndSymptoms(without_underscore).csv
   │   └── Disease precaution.csv
   ├── disease_prediction.py
   ├── requirements.txt
   └── start_backend.bat (Windows) or start_backend.sh (Linux/Mac)
   ```

## Step 4: Start Backend Service

### Option A: Using the startup script
- **Windows:** Double-click `start_backend.bat`
- **Linux/Mac:** 
  ```bash
  chmod +x start_backend.sh
  ./start_backend.sh
  ```

### Option B: Manual start
```bash
cd backend
python disease_prediction.py
```

You should see output like:
```
Loading data...
Data loaded successfully
Training model...
Model trained successfully. Test Accuracy: 0.XX
Model ready! Starting Flask server...
 * Running on http://0.0.0.0:5000
```

## Step 5: Test the Integration

1. **Test backend API:**
   ```bash
   cd backend
   python test_api.py
   ```

2. **Test frontend integration:**
   - Open `http://localhost:5173` in your browser
   - Try asking health-related questions like:
     - "I have a headache and fever"
     - "I'm experiencing muscle pain and fatigue"

## Troubleshooting

### Common Issues

1. **Import Errors in Python:**
   ```bash
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

2. **TensorFlow Installation Issues:**
   - Try: `pip install tensorflow-cpu` (for CPU-only systems)
   - Or: `conda install tensorflow` (if using Anaconda)

3. **Dataset Loading Errors:**
   - Ensure CSV files are in the correct location
   - Check file permissions
   - Verify CSV format (no special characters in headers)

4. **Frontend Can't Connect to Backend:**
   - Verify backend is running on port 5000
   - Check browser console for CORS errors
   - Ensure both services are running simultaneously

5. **Voice Recording Issues:**
   - Use HTTPS or localhost (Web Speech API requirement)
   - Check browser permissions for microphone
   - Try refreshing the page

### Performance Optimization

1. **Model Training:**
   - The model trains on first startup (may take 1-2 minutes)
   - Subsequent runs will be faster

2. **Memory Usage:**
   - TensorFlow can be memory-intensive
   - Close other applications if experiencing issues

## API Endpoints Reference

| Endpoint | Method | Description | Example |
|----------|--------|-------------|---------|
| `/health` | GET | Service health check | `curl http://localhost:5000/health` |
| `/symptoms` | GET | Get available symptoms | `curl http://localhost:5000/symptoms` |
| `/predict` | POST | Predict disease | `curl -X POST -H "Content-Type: application/json" -d '{"symptoms":["fever","headache"]}' http://localhost:5000/predict` |
| `/predict_with_precautions` | POST | Predict with precautions | `curl -X POST -H "Content-Type: application/json" -d '{"symptoms":["fever","headache"]}' http://localhost:5000/predict_with_precautions` |

## Development Workflow

1. **Frontend Changes:** Edit files in `src/` directory
2. **Backend Changes:** Edit files in `backend/` directory
3. **Testing:** Use `test_api.py` for backend testing
4. **Restart Services:** Restart both frontend and backend after major changes

## Support

If you encounter issues:
1. Check the browser console for frontend errors
2. Check the terminal for backend errors
3. Verify all dependencies are installed correctly
4. Ensure datasets are properly formatted and located

## Next Steps

After successful setup:
- Customize the symptom database
- Add more diseases and symptoms
- Implement user authentication
- Add data persistence
- Deploy to production environment
