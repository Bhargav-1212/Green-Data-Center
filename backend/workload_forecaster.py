import os
import numpy as np

class WorkloadForecaster:
    def __init__(self, model_path="models/workload_lstm.h5"):
        self.model_path = model_path
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(self.model_path):
            pass # Import tensorflow lazily
        else:
            print("Workload LSTM model not found. Using sine-wave diurnal heuristic fallback.")
            
    def predict(self, current_workload: float, time_of_day_hour: float):
        """
        Returns a list of predicted total workloads for +1h, +2h, +3h, +4h
        """
        if self.model is None:
            # Sine wave diurnal pattern heuristic
            forecasts = []
            for offset in range(1, 5):
                future_hour = (time_of_day_hour + offset) % 24
                # Peak load around 14:00 (2pm)
                base = 40.0
                peak_factor = np.sin((future_hour - 8)/24.0 * np.pi) * 30.0
                val = base + peak_factor
                # Dampen towards current
                val = (val * 0.7) + (current_workload * 0.3)
                forecasts.append(max(float(val), 5.0))
            return forecasts
            
        return [current_workload] * 4
