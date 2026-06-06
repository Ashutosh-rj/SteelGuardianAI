import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_synthetic_data(n_samples: int = 10000, n_equipment: int = 5) -> pd.DataFrame:
    """
    Generates realistic synthetic sensor data for steel manufacturing equipment.
    Injects degradation trends to simulate Remaining Useful Life (RUL) and failures.
    """
    np.random.seed(42)
    
    # Base operational ranges
    ranges = {
        "temperature": {"mean": 150.0, "std": 5.0},
        "vibration": {"mean": 1.2, "std": 0.1},
        "pressure": {"mean": 5.0, "std": 0.2},
        "rpm": {"mean": 1200.0, "std": 10.0},
        "current": {"mean": 45.0, "std": 1.5},
        "power_kw": {"mean": 200.0, "std": 5.0}
    }
    
    records = []
    start_time = datetime.now() - timedelta(days=30)
    
    for eq_idx in range(n_equipment):
        equipment_id = f"EQ-{eq_idx+100}"
        
        # Determine if this equipment will fail in the window
        will_fail = np.random.choice([True, False], p=[0.4, 0.6])
        failure_point = np.random.randint(int(n_samples * 0.5), n_samples) if will_fail else n_samples * 2
        
        for i in range(n_samples):
            current_time = start_time + timedelta(minutes=i*15)
            
            # Calculate degradation factor (exponential curve approaching failure)
            # If not failing, degradation is minimal
            if i < failure_point:
                progress = i / failure_point
                degradation = np.exp(progress * 2) - 1 if will_fail else (progress * 0.1)
            else:
                # Post-failure or replacement logic could go here; we assume failure halts the machine
                # For synthetic continuity, we reset it
                degradation = 0
                failure_point = i + np.random.randint(int(n_samples * 0.5), n_samples)
            
            # Inject noise and degradation
            temp = np.random.normal(ranges["temperature"]["mean"], ranges["temperature"]["std"]) + (degradation * 15)
            vib = np.random.normal(ranges["vibration"]["mean"], ranges["vibration"]["std"]) + (degradation * 2.5)
            pres = np.random.normal(ranges["pressure"]["mean"], ranges["pressure"]["std"]) - (degradation * 1.5)
            rpm = np.random.normal(ranges["rpm"]["mean"], ranges["rpm"]["std"]) - (degradation * 50)
            curr = np.random.normal(ranges["current"]["mean"], ranges["current"]["std"]) + (degradation * 8)
            power = np.random.normal(ranges["power_kw"]["mean"], ranges["power_kw"]["std"]) + (degradation * 25)
            
            # Target labels
            rul_hours = max((failure_point - i) * 0.25, 0) if will_fail else 1000.0
            rul_days = rul_hours / 24.0
            
            # Binary failure label (failing within next 7 days)
            failure_7d = 1 if (rul_days <= 7.0 and will_fail) else 0
            
            # Anomalies (random spikes)
            if np.random.random() < 0.01:
                temp += np.random.normal(30, 5)
                vib += np.random.normal(1.5, 0.2)
                
            records.append({
                "equipment_id": equipment_id,
                "timestamp": current_time.isoformat(),
                "temperature": round(temp, 2),
                "vibration": round(vib, 3),
                "pressure": round(pres, 2),
                "rpm": round(rpm, 1),
                "current": round(curr, 2),
                "power_kw": round(power, 2),
                "rul_days": round(rul_days, 2),
                "failure_7d": failure_7d
            })
            
    df = pd.DataFrame(records)
    return df

if __name__ == "__main__":
    print("Generating synthetic data...")
    df = generate_synthetic_data(10000, 5)
    df.to_csv("synthetic_sensor_data.csv", index=False)
    print(f"Generated {len(df)} rows. Saved to synthetic_sensor_data.csv")
