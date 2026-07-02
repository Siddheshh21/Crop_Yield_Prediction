# Crop Yield Prediction and Optimization Web Application

An AI-driven application for predicting crop yields and providing optimization recommendations to farmers.

## Features

- **Yield Prediction**: Uses XGBoost/LightGBM models to predict crop yields based on various parameters
- **Optimization & Decision Support**:
  - Fertilizer Optimization
  - Irrigation Planning
  - Seed Rate Recommendation
  - Pesticide Management
- **Farmer-Centric Dashboard**
- **What-If Analysis**
- **Visualization & Analytics**
- **Multilingual Support**
- **Satellite Integration**
- **Climate Scenarios**
- **Chatbot/Voice Assistant**

## Setup

### Backend
1. Install dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
2. Initialize and seed the SQLite database:
   ```bash
   python utils/init_db.py
   ```
3. Train the crop yield prediction model (generates `trained_model.joblib` locally from the dataset):
   ```bash
   python train_model.py
   ```
4. Run the API server:
   ```bash
   python app.py
   ```

### Frontend
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Run the React application:
   ```bash
   npm start
   ```

## Project Structure

- `/backend`: Flask API and ML models
- `/frontend`: React application
- `/data`: Sample datasets and schemas
- `/models`: Trained ML models
- `/notebooks`: Jupyter notebooks for data analysis and model training