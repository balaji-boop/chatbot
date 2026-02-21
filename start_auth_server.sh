#!/bin/bash
echo "Starting Authentication Server..."
echo ""
echo "Make sure you have installed the required packages:"
echo "pip install -r requirements_auth.txt"
echo ""
echo "Starting server on http://localhost:5002"
echo ""
cd "$(dirname "$0")"
python3 auth_api.py
