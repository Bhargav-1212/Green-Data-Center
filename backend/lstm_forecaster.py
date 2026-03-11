import os
import numpy as np
import tensorflow as tf
from sklearn.preprocessing import StandardScaler
import pickle

class LSTMForecaster:
    def __init__(self, model_path="models/lstm_model.h5", scaler_path="models/lstm_scaler.pkl"):
        self.model_path = model_path
        self.scaler_path = scaler_path
        self.model = None
        self.scaler = None
        
        # Load immediately if exists
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path) and os.path.exists(self.scaler_path):
            self.model = tf.keras.models.load_model(self.model_path)
            with open(self.scaler_path, 'rb') as f:
                self.scaler = pickle.load(f)
            print("Loaded LSTM Forecaster successfully.")
        else:
            print("LSTM model or scaler not found. Train models first.")
            
    def predict(self, recent_history_df):
        """
        Expects a DataFrame with the last 20 time steps of one server.
        Columns: ['cpu_utilization', 'temperature', 'power_draw']
        Returns dict with 3 predictions: +5m, +10m, +15m
        """
        if self.model is None or self.scaler is None:
            return {"T_5m": 0.0, "T_10m": 0.0, "T_15m": 0.0}
            
        features = recent_history_df[['cpu_utilization', 'temperature', 'power_draw']].values
        
        # Ensure we have exactly 20 timesteps. If we have fewer, pad with first value
        if len(features) < 20:
            pad_size = 20 - len(features)
            pad_arr = np.repeat(features[0:1], pad_size, axis=0)
            features = np.vstack([pad_arr, features])
        elif len(features) > 20:
            features = features[-20:]
            
        # Scale features
        scaled_features = self.scaler.transform(features)
        
        # Reshape for LSTM (1, 20, 3)
        input_data = scaled_features.reshape(1, 20, 3)
        
        # Predict
        prediction = self.model.predict(input_data, verbose=0)
        
        # Output is scaled temperatures for next 3 steps. We need to inverse transform just the temp column.
        # Temp is index 1.
        dummy_array = np.zeros((3, 3))
        dummy_array[:, 1] = prediction[0]
        unscaled_pred = self.scaler.inverse_transform(dummy_array)
        temps = unscaled_pred[:, 1]
        
        return {
            "T_5m": float(round(temps[0], 2)),
            "T_10m": float(round(temps[1], 2)),
            "T_15m": float(round(temps[2], 2))
        }
