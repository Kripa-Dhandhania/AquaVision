import os
import sys
import joblib
import pandas as pd
import numpy as np

# Import your existing feature extraction function
from feature_extraction_mendeley import extract_features


# ============================================================
# PATHS
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Mendeley regression models
MENDELEY_MODEL_DIR = os.path.join(
    BASE_DIR,
    "mendeley_models_random"
)

PH_MODEL_PATH = os.path.join(
    MENDELEY_MODEL_DIR,
    "ph_model.pkl"
)

TDS_MODEL_PATH = os.path.join(
    MENDELEY_MODEL_DIR,
    "tds_model.pkl"
)

TEMP_MODEL_PATH = os.path.join(
    MENDELEY_MODEL_DIR,
    "temp_model.pkl"
)

FEATURE_COLUMNS_PATH = os.path.join(
    MENDELEY_MODEL_DIR,
    "feature_columns.pkl"
)

# Old visual classification model
CLASSIFICATION_MODEL_PATH = os.path.join(
    BASE_DIR,
    "model_tuned1.pkl"
)


# ============================================================
# LOAD MODELS
# ============================================================

print("[+] Loading models...")

try:
    ph_model = joblib.load(PH_MODEL_PATH)
    tds_model = joblib.load(TDS_MODEL_PATH)
    temp_model = joblib.load(TEMP_MODEL_PATH)

    print("[+] Mendeley pH model loaded.")
    print("[+] Mendeley TDS model loaded.")
    print("[+] Mendeley Temperature model loaded.")

except Exception as e:
    print(f"[-] Error loading Mendeley models: {e}")
    sys.exit(1)


# Load feature columns used by the Mendeley models
try:
    feature_columns = joblib.load(FEATURE_COLUMNS_PATH)
    print("[+] Feature columns loaded.")

except Exception as e:
    print(f"[-] Error loading feature columns: {e}")
    sys.exit(1)


# Load Clean/Turbid/Polluted classifier
try:
    classification_model = joblib.load(
        CLASSIFICATION_MODEL_PATH
    )

    print("[+] Water classification model loaded.")

except Exception as e:
    print(
        f"[-] Warning: Classification model could not be loaded: {e}"
    )

    classification_model = None


print("[+] All available models loaded successfully.\n")


# ============================================================
# HELPER: PREPARE FEATURES
# ============================================================

def prepare_features(features):
    """
    Converts extracted image features into the exact
    feature order expected by the ML models.
    """

    row = {}

    for column in feature_columns:
        row[column] = features.get(column, 0.0)

    return pd.DataFrame([row])


# ============================================================
# CLASSIFICATION
# ============================================================

def classify_water(features):
    """
    Predict Clean / Turbid / Polluted using the existing
    visual classification Random Forest.
    """

    if classification_model is None:

        # Fallback classification based on visual turbidity.
        # This is ONLY used if the classifier model is unavailable.

        visual_turbidity = features.get(
            "Visual_Turbidity_Index",
            features.get("Turbidity", 0.0)
        )

        particle_count = features.get(
            "Particle Count",
            0
        )

        if visual_turbidity < 0.20 and particle_count <= 10:
            return "Clean Water", 0.70

        elif visual_turbidity < 0.35 and particle_count <= 30:
            return "Turbid Water", 0.65

        else:
            return "Highly Polluted Water", 0.60

    # Prepare features for old classifier.
    #
    # Your old classifier was trained using:
    #
    # Particle Count
    # Brightness
    # Contrast
    # Edge Density
    # Texture
    # Turbidity
    # Mean_hue
    # Mean_sat
    # Mean_val
    # Lap_var
    # Entropy
    # Mean_R
    # Mean_G
    # Mean_B
    # Std_R
    # Std_G
    # Std_B
    # GLCM_Contrast
    # GLCM_Correlation
    # GLCM_Energy
    # GLCM_Homogeneity

    classifier_features = [
        "Particle Count",
        "Brightness",
        "Contrast",
        "Edge Density",
        "Texture",
        "Turbidity",
        "Mean_hue",
        "Mean_sat",
        "Mean_val",
        "Lap_var",
        "Entropy",
        "Mean_R",
        "Mean_G",
        "Mean_B",
        "Std_R",
        "Std_G",
        "Std_B",
        "GLCM_Contrast",
        "GLCM_Correlation",
        "GLCM_Energy",
        "GLCM_Homogeneity"
    ]

    row = {}

    for column in classifier_features:
        row[column] = features.get(column, 0.0)

    df = pd.DataFrame([row])

    prediction = classification_model.predict(df)[0]

    # Get confidence if available
    try:
        probabilities = classification_model.predict_proba(df)[0]
        confidence = float(np.max(probabilities))

    except Exception:
        confidence = 0.70

    label = str(prediction).strip().lower()

    if label == "clean":
        classification = "Clean Water"

    elif label == "turbid":
        classification = "Turbid Water"

    elif label == "polluted":
        classification = "Highly Polluted Water"

    else:
        classification = str(prediction)

    return classification, confidence


# ============================================================
# PURITY SCORE
# ============================================================

def calculate_purity_score(
    classification,
    ph,
    tds,
    temperature
):
    """
    Calculates an indicative 0-100 water purity score.

    IMPORTANT:
    This is a project-level heuristic score.
    It is NOT a laboratory-certified water safety score.
    """

    score = 100.0

    # --------------------------------------------------------
    # pH component
    # --------------------------------------------------------

    # Ideal approximate drinking-water range
    # used for this project score.
    #
    # We keep this deliberately simple because the model
    # itself predicts pH from image features.

    if 6.5 <= ph <= 8.5:

        ph_penalty = 0

    elif ph < 6.5:

        ph_penalty = min(
            25,
            (6.5 - ph) * 12
        )

    else:

        ph_penalty = min(
            25,
            (ph - 8.5) * 12
        )

    score -= ph_penalty

    # --------------------------------------------------------
    # TDS component
    # --------------------------------------------------------

    if tds <= 300:

        tds_penalty = 0

    elif tds <= 500:

        tds_penalty = 10

    elif tds <= 1000:

        tds_penalty = 25

    else:

        tds_penalty = 40

    score -= tds_penalty

    # --------------------------------------------------------
    # Temperature component
    # --------------------------------------------------------

    # Temperature is treated as a supporting parameter,
    # rather than a direct drinking-water safety measure.

    if 20 <= temperature <= 30:

        temp_penalty = 0

    elif 15 <= temperature < 20 or 30 < temperature <= 35:

        temp_penalty = 5

    else:

        temp_penalty = 10

    score -= temp_penalty

    # --------------------------------------------------------
    # Visual classification component
    # --------------------------------------------------------

    if classification == "Clean Water":

        visual_penalty = 0

    elif classification == "Turbid Water":

        visual_penalty = 15

    elif classification == "Highly Polluted Water":

        visual_penalty = 35

    else:

        visual_penalty = 10

    score -= visual_penalty

    # Keep score between 0 and 100
    score = max(0, min(100, score))

    return round(score, 1)


# ============================================================
# PURITY CATEGORY
# ============================================================

def get_purity_category(score):

    if score >= 85:

        return "High Purity"

    elif score >= 70:

        return "Good / Acceptable"

    elif score >= 50:

        return "Moderate"

    elif score >= 25:

        return "Poor"

    else:

        return "Very Poor"


# ============================================================
# MAIN PREDICTION FUNCTION
# ============================================================

def predict_water_quality(image_path):

    print("=" * 60)
    print("AQUAVISION - WATER QUALITY ANALYSIS")
    print("=" * 60)

    print("\n[1/4] Processing image:")
    print(image_path)

    if not os.path.exists(image_path):

        raise FileNotFoundError(
            f"Image not found: {image_path}"
        )

    # --------------------------------------------------------
    # STEP 1: Extract visual features
    # --------------------------------------------------------

    print("\n[2/4] Extracting image features...")

    features = extract_features(image_path)

    print("[+] Feature extraction completed.")

    # --------------------------------------------------------
    # STEP 2: Prepare features
    # --------------------------------------------------------

    X = prepare_features(features)

    # --------------------------------------------------------
    # STEP 3: Predict pH, TDS and temperature
    # --------------------------------------------------------

    print("\n[3/4] Predicting water parameters...")

    predicted_ph = float(
        ph_model.predict(X)[0]
    )

    predicted_tds = float(
        tds_model.predict(X)[0]
    )

    predicted_temp = float(
        temp_model.predict(X)[0]
    )

    # --------------------------------------------------------
    # STEP 4: Classification
    # --------------------------------------------------------

    classification, classification_confidence = classify_water(
        features
    )

    # --------------------------------------------------------
    # Purity score
    # --------------------------------------------------------

    purity_score = calculate_purity_score(
        classification,
        predicted_ph,
        predicted_tds,
        predicted_temp
    )

    purity_category = get_purity_category(
        purity_score
    )

    # --------------------------------------------------------
    # Parameter statuses
    # --------------------------------------------------------

    if predicted_ph < 6.5:

        ph_status = "Low pH"

    elif predicted_ph <= 8.5:

        ph_status = "Normal pH"

    else:

        ph_status = "High pH"

    if predicted_tds <= 300:

        tds_status = "Low / Acceptable TDS"

    elif predicted_tds <= 500:

        tds_status = "Moderate TDS"

    elif predicted_tds <= 1000:

        tds_status = "High TDS"

    else:

        tds_status = "Very High TDS"

    # --------------------------------------------------------
    # Display result
    # --------------------------------------------------------

    print("\n" + "=" * 60)
    print("FINAL WATER QUALITY RESULT")
    print("=" * 60)

    print(f"\nClassification       : {classification}")

    print(
        f"Classification Confidence : "
        f"{classification_confidence * 100:.1f}%"
    )

    print(
        f"\nAverage Purity Score : "
        f"{purity_score}/100"
    )

    print(
        f"Purity Category      : "
        f"{purity_category}"
    )

    print("\nEstimated Parameters")
    print("-" * 40)

    print(
        f"pH                   : "
        f"{predicted_ph:.2f}"
    )

    print(
        f"pH Status            : "
        f"{ph_status}"
    )

    print(
        f"TDS                  : "
        f"{predicted_tds:.1f} mg/L"
    )

    print(
        f"TDS Status           : "
        f"{tds_status}"
    )

    print(
        f"Temperature          : "
        f"{predicted_temp:.2f} °C"
    )

    print(
        f"\nVisual Turbidity     : "
        f"{features.get('Visual_Turbidity_Index', 0):.4f}"
    )

    print(
        f"Particle Count       : "
        f"{features.get('Particle Count', 0)}"
    )

    print("=" * 60)

    # --------------------------------------------------------
    # Return dictionary for API / React frontend
    # --------------------------------------------------------

    return {

        "classification": classification,

        "classification_confidence": round(
            classification_confidence * 100,
            1
        ),

        "purity_score": purity_score,

        "purity_category": purity_category,

        "ph": round(
            predicted_ph,
            2
        ),

        "ph_status": ph_status,

        "tds": round(
            predicted_tds,
            1
        ),

        "tds_status": tds_status,

        "temperature": round(
            predicted_temp,
            2
        ),

        "visual_turbidity_index": round(
            features.get(
                "Visual_Turbidity_Index",
                0
            ),
            4
        ),

        "particle_count": int(
            features.get(
                "Particle Count",
                0
            )
        )
    }


# ============================================================
# COMMAND LINE INTERFACE
# ============================================================

if __name__ == "__main__":

    if len(sys.argv) < 2:

        print(
            "\nUsage:"
        )

        print(
            "python predict_water_quality.py "
            "\"path/to/image.jpg\""
        )

        sys.exit(1)

    image_path = sys.argv[1]

    try:

        result = predict_water_quality(
            image_path
        )

        print("\nJSON RESULT")
        print("-" * 40)

        import json

        print(
            json.dumps(
                result,
                indent=2
            )
        )

    except Exception as e:

        print(
            f"\n[-] Prediction failed: {e}"
        )

        import traceback

        traceback.print_exc()

        sys.exit(1)