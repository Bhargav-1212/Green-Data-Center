import os
import numpy as np

try:
    from stable_baselines3 import PPO
    HAS_SB3 = True
except ImportError:
    HAS_SB3 = False

class OptimizationAgent:
    def __init__(self, model_path="models/ppo_agent.zip"):
        self.model_path = model_path
        self.model = None
        self.load_model()
        
    def load_model(self):
        if HAS_SB3 and os.path.exists(self.model_path):
            self.model = PPO.load(self.model_path)
            print("Loaded PPO Optimization Agent successfully.")
        else:
            print("PPO agent model not found or SB3 not installed. Using heuristic fallback.")
            
    def get_action(self, state_vector):
        """
        Takes a flat array containing normalized state of all 20 servers.
        Returns array of 20 discrete actions.
        0: Do Nothing
        1: Migrate Workload
        2: Increase Cooling
        3: Suspend Server
        """
        if self.model is None:
            # Fallback heuristic policy
            actions = []
            # Assuming state_vector is [cpu, temp, risk...]*20
            # Rough heuristic based on temperature
            for i in range(0, len(state_vector), 3):
                temp = state_vector[i+1] # un-normalized or normalized, assumed normalized 0-1
                if temp > 0.8: # Critical
                    actions.append(2) # Cool
                elif temp > 0.6: # Warning
                    actions.append(1) # Migrate
                else:
                    actions.append(0) # Do nothing
            return actions
            
        action, _states = self.model.predict(state_vector, deterministic=True)
        return action.tolist()

    def translate_action(self, action_idx):
        mapping = {
            0: "No Action",
            1: "Migrate",
            2: "Cool",
            3: "Suspend"
        }
        return mapping.get(action_idx, "Unknown")
