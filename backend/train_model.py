import os
import sys
from models.yield_prediction import YieldPredictor

def main():
    # Path to the dataset
    dataset_path = os.path.join(os.path.dirname(__file__), 'data', 'unified_crop_yield_dataset.csv')
    
    # Path to save the trained model
    model_path = os.path.join(os.path.dirname(__file__), 'models', 'trained_model.joblib')
    
    print(f"Training model with dataset: {dataset_path}")
    
    # Check if dataset exists
    if not os.path.exists(dataset_path):
        print(f"Error: Dataset not found at {dataset_path}")
        sys.exit(1)
    
    # Initialize and train the model
    predictor = YieldPredictor(dataset_path=dataset_path)
    
    # Save the trained model
    predictor.save_model(model_path)
    
    print(f"Model training completed and saved to {model_path}")
    print("You can now use this model for crop yield predictions!")

if __name__ == "__main__":
    main()