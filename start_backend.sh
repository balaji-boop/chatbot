#!/bin/bash

echo "Starting SmartHealthBot Backend Service..."
echo ""
echo "Make sure you have:"
echo "1. Python installed"
echo "2. Required packages installed (pip install -r requirements.txt)"
echo "3. Datasets in the Datasets folder"
echo ""
echo "Starting Flask server..."

python3 disease_prediction.py
