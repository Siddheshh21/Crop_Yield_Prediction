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

### Backend setup and compilation:
1. Navigate to the backend directory and install Python dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
2. Initialize and seed the SQLite database:
   ```bash
   python utils/init_db.py
   ```
3. Train the crop yield prediction model (generates the model locally from the dataset):
   ```bash
   python train_model.py
   ```
4. Run the Flask development API server:
   ```bash
   python app.py
   ```

### Frontend setup and compilation:
1. Navigate to the frontend directory and install npm packages:
   ```bash
   cd frontend
   npm install
   ```
2. Run the React SPA application:
   ```bash
   npm start
   ```

## Repository Exclusions & Local File Generation

To keep the repository light and avoid requiring Git LFS (Large File Storage) for GitHub uploads, the following local runtime files are added to `.gitignore` and must be generated upon initial setup:

1. **`trained_model.joblib` (ML Model, ~445MB)**:
   * **Why Excluded**: Exceeds GitHub's single-file limit of 100MB.
   * **How to Generate**: Run `python train_model.py` in the `backend` folder. This trains the model from `backend/data/unified_crop_yield_dataset.csv` and saves the binary file to `backend/models/trained_model.joblib`.
     
2. **`crop_yield_prediction.db` (SQLite Database)**:
   * **Why Excluded**: Local database instance.
   * **How to Generate**: Run `python utils/init_db.py` in the `backend` folder to create database tables and seed them with sample agricultural optimization records.

## Project Structure

- `/backend`: Flask API and ML models
- `/frontend`: React application
- `/data`: Sample datasets and schemas
- `/models`: Trained ML models
- `/notebooks`: Jupyter notebooks for data analysis and model training