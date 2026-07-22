import os
import joblib
import pandas as pd
import numpy as np

# Path to trained model and feature list
MODEL_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(MODEL_DIR, "model_tuned1.pkl")
if not os.path.exists(MODEL_PATH):
    MODEL_PATH = os.path.join(MODEL_DIR, "model.pkl")

FEATURE_COLS_PATH = os.path.join(MODEL_DIR, "feature_columns.pkl")

# Load model and feature column names globally for fast predictions
try:
    _model = joblib.load(MODEL_PATH)
except Exception as e:
    _model = None
    print(f"[-] Warning: Failed to load ML model from {MODEL_PATH}: {e}")

try:
    _feature_columns = joblib.load(FEATURE_COLS_PATH)
except Exception as e:
    _feature_columns = [
        "Particle Count", "Brightness", "Contrast", "Edge Density",
        "Texture", "Turbidity", "Mean_hue", "Mean_sat", "Mean_val",
        "Lap_var", "Entropy", "Mean_R", "Mean_G", "Mean_B",
        "Std_R", "Std_G", "Std_B", "GLCM_Contrast", "GLCM_Correlation",
        "GLCM_Energy", "GLCM_Homogeneity"
    ]

def predict_water_quality(features: dict) -> dict:
    """
    Predicts water quality classification, score, TDS, and lab test recommendations using the trained ML model.
    """
    if _model is not None:
        # Prepare input vector for ML model
        row_data = {}
        for col in _feature_columns:
            row_data[col] = features.get(col, 0.0)

        df = pd.DataFrame([row_data])
        
        # Predict class label and probabilities
        pred_label = _model.predict(df)[0]  # 'Clean', 'Turbid', or 'Polluted'
        proba = _model.predict_proba(df)[0]
        classes = list(_model.classes_)
        
        # Get probability of the predicted class
        if pred_label in classes:
            idx = classes.index(pred_label)
            confidence = float(proba[idx])
        else:
            confidence = 0.85
    else:
        # Heuristic fallback if model pkl is missing
        turb = features.get("turbidity", 1.0)
        p_cnt = features.get("particle_count", 0)
        if turb < 2.0 and p_cnt <= 5:
            pred_label = "Clean"
        elif turb < 6.0 and p_cnt <= 15:
            pred_label = "Turbid"
        else:
            pred_label = "Polluted"
        confidence = 0.90

    # Normalize label string to standard display categories
    label_str = str(pred_label).strip().lower()
    
    if label_str in ["clean", "clean water"]:
        classification = "Clean Water"
        # Calculate WQS score in range 85 - 98
        score = int(round(85 + min(13, (confidence * 12) + max(0, (5 - features.get("particle_count", 0)) * 0.5))))
        tds_min, tds_max = 120, 240
        tds_category = "Ideal Drinking Range (<300 mg/L)"
        tds_remarks = "Low mineral concentration; optimal for consumption and domestic use."
        recommendations = [
            "Sample meets WHO standards for potable drinking water.",
            "Maintain current filtration and regular periodic testing.",
            "Store in clean, sealed glass or food-grade stainless steel containers."
        ]
        lab_tests = [
            {
                "test_name": "Routine Microbiological Screening",
                "purpose": "Verify absence of E. coli and coliform bacteria.",
                "priority": "Low"
            }
        ]
    elif label_str in ["turbid", "turbid water", "moderately turbid"]:
        classification = "Moderately Turbid"
        # Calculate WQS score in range 55 - 79
        score = int(round(60 + min(18, (confidence * 15) - (features.get("particle_count", 5) * 0.5))))
        tds_min, tds_max = 310, 490
        tds_category = "Acceptable / Slightly Elevated (300-500 mg/L)"
        tds_remarks = "Moderate dissolved solids or suspended particles present. Filtration recommended."
        recommendations = [
            "Boil water or use active carbon / sediment filter before drinking.",
            "Inspect supply source or holding tanks for sediment accumulation.",
            "Re-test sample after passing through a 5-micron filter."
        ]
        lab_tests = [
            {
                "test_name": "Total Dissolved Solids (TDS) Metering",
                "purpose": "Accurately measure ionic conductivity and mineral load.",
                "priority": "Medium"
            },
            {
                "test_name": "Heavy Metals Screen (Lead, Iron)",
                "purpose": "Check for pipe corrosion or heavy metal leaching.",
                "priority": "Medium"
            }
        ]
    else: # Polluted
        classification = "Highly Polluted Water"
        # Calculate WQS score in range 15 - 49
        score = max(15, int(round(45 - (features.get("particle_count", 10) * 1.2) - (features.get("turbidity", 5) * 1.5))))
        tds_min, tds_max = 520, 890
        tds_category = "High Risk / Contaminated (>500 mg/L)"
        tds_remarks = "Exceeds safety thresholds. High particle count or organic matter detected."
        recommendations = [
            "DO NOT CONSUME WITHOUT MULTI-STAGE REVERSE OSMOSIS (RO) TREATMENT.",
            "Notify local health authorities or water management department.",
            "Perform comprehensive laboratory chemical & microbiological testing."
        ]
        lab_tests = [
            {
                "test_name": "Full Biological & Pathogen Panel",
                "purpose": "Detect pathogenic microorganisms (Salmonella, Cholera, Parasites).",
                "priority": "High"
            },
            {
                "test_name": "Chemical Oxygen Demand (COD) & Nitrates",
                "purpose": "Quantify organic runoff, agricultural fertilizers, or sewage ingress.",
                "priority": "High"
            }
        ]

    return {
        "score": min(99, max(10, score)),
        "classification": classification,
        "confidence": round(confidence * 100, 1),
        "tds_min": tds_min,
        "tds_max": tds_max,
        "tds_category": tds_category,
        "tds_remarks": tds_remarks,
        "recommendations": recommendations,
        "lab_tests": lab_tests
    }
