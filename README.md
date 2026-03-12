# 🟢 Green Data Center AI: Intelligent Monitoring & Optimization

![Green Data Center Hero](assets/hero.png)

**Green Data Center AI** is a cutting-edge, machine-learning-driven monitoring and optimization platform designed to enhance energy efficiency and thermal safety in modern data centers. By combining real-time telemetry with predictive modeling and autonomous AI agents, it reduces power consumption while maintaining strict safety thresholds.

---

## 🚀 Key Features

### 🖥️ Intelligent Monitoring
- **Live Server Grid**: Real-time tracking of 20 server nodes with granular CPU, Temperature, and Power metrics.
- **Predictive Thermal Map**: Visualizes 15-minute temperature trajectories using LSTM neural networks.
- **Energy Analytics**: Detailed breakdown of PUE (Power Usage Effectiveness) and CO2 avoidance estimates.

### 🧠 Machine Learning Engine
- **LSTM Forecaster**: Predicts future thermal spikes with high accuracy (RMSE < 1.5).
- **XGBoost Risk Classifier**: Labels servers as Safe, Warning, or Critical based on live data patterns.
- **Cold Source Agent**: An XGBoost-powered facility agent trained on historical data to optimize chiller and AHU cooling strategies.
- **RL Optimization (Heuristic)**: Graceful policy fallback for autonomous workload migration and cooling adjustments.

### ⚙️ Full-Stack Architecture
- **Realistic Simulator**: A time-varying server simulator with thermal lag and hotspot injection capabilities.
- **FastAPI Backend**: A high-performance Python bridge driving the ML inference and data streaming.
- **React Frontend**: A premium, responsive dashboard with custom Recharts visualizations and a modern sky-blue light theme.

---

## 🛠️ Tech Stack

- **Frontend**: [React](https://reactjs.org/) (Vite), [Recharts](https://recharts.org/), Lucide Icons, Axios.
- **Backend**: Python 3.13, [FastAPI](https://fastapi.tiangolo.com/), Uvicorn, SQLAlchemy (SQLite).
- **ML/DS**: TensorFlow, Scikit-learn, XGBoost, Pandas, NumPy.

---

## 📦 Installation & Setup

### 1. Backend Setup
```bash
cd backend
# Create virtual environment
python -m venv venv
# Activate (Windows)
.\venv\Scripts\activate
# Install dependencies
pip install fastapi uvicorn pandas numpy scikit-learn xgboost tensorflow sqlalchemy
# Run the server
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup
```bash
# In the root directory
npm install
# Run development server
npm run dev
```

---

## 📊 Dashboard Overview

### **Live Server Monitor**
View all 20 nodes with inline progress rings and expandable trend charts. Filter by risk level or search by ID.

### **AI Optimization**
Monitor the decisions made by the **Cold Source AI** and **RL Engine**. Adjust optimization weights and constraint settings in real-time.

### **Temperature Forecast**
Interactive predictive lines showing the thermal future of every server node, allowing for proactive cooling adjustments.

---

## 📜 Repository Structure
```
├── assets/             # Project images and assets
├── backend/            # FastAPI server, simulator, and agent logic
│   └── models/         # Saved ML model weights (.json / .h5)
├── public/             # Static assets for React
├── src/                # React components and layouts
├── datacenter.db       # Persistent SQLite store for telemetry data
└── package.json        # Frontend dependencies
```

---

## 🤝 Project Origin
Developed as an integrated proof-of-concept for **Green Data Center Intelligence**, focusing on the intersection of Machine Learning and Sustainability.

---

*Pushed to [Bhargav-1212/Green-Data-Center](https://github.com/Bhargav-1212/Green-Data-Center.git)*
