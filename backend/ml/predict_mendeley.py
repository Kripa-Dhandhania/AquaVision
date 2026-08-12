import os
import sys
import joblib
import pandas as pd

# Import the SAME feature extraction function
from feature_extraction_mendeley import extract_features


# ============================================================
# PATHS
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_DIR = os.path.join(
    BASE_DIR,
    "mendeley_models_random"
)

PH_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "ph_model.pkl"
)

TDS_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "tds_model.pkl"
)

TEMP_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "temp_model.pkl"
)

FEATURE_COLUMNS_PATH = os.path.join(
    MODEL_DIR,
    "feature_columns.pkl"
)


# ============================================================
# LOAD MODELS
# ============================================================

print("[+] Loading models...")

ph_model = joblib.load(PH_MODEL_PATH)
tds_model = joblib.load(TDS_MODEL_PATH)
temp_model = joblib.load(TEMP_MODEL_PATH)

feature_columns = joblib.load(FEATURE_COLUMNS_PATH)

print("[+] Models loaded successfully.")


# ============================================================
# PREDICTION FUNCTION
# ============================================================

def predict_water_parameters(image_path):

    print(f"\n[+] Processing image:")
    print(image_path)

    # --------------------------------------------------------
    # 1. Extract visual features
    # --------------------------------------------------------

    features = extract_features(image_path)

    if features is None:
        raise ValueError("Could not extract features from image.")

    # --------------------------------------------------------
    # 2. Create dataframe with EXACT model features
    # --------------------------------------------------------

    row = {}

    for column in feature_columns:

        if column not in features:
            raise ValueError(
                f"Missing required feature: {column}"
            )

        row[column] = features[column]

    X = pd.DataFrame([row])

    # Ensure exact column order
    X = X[feature_columns]

    # --------------------------------------------------------
    # 3. Predict pH
    # --------------------------------------------------------

    predicted_ph = float(
        ph_model.predict(X)[0]
    )

    # --------------------------------------------------------
    # 4. Predict TDS
    # --------------------------------------------------------

    predicted_tds = float(
        tds_model.predict(X)[0]
    )

    # --------------------------------------------------------
    # 5. Predict Temperature
    # --------------------------------------------------------

    predicted_temp = float(
        temp_model.predict(X)[0]
    )

    # --------------------------------------------------------
    # 6. Get visual features for display
    # --------------------------------------------------------

    visual_turbidity = float(
        features["Visual_Turbidity_Index"]
    )

    particle_count = int(
        features["Particle Count"]
    )

    brightness = float(
        features["Brightness"]
    )

    # --------------------------------------------------------
    # 7. Basic water-quality interpretation
    # --------------------------------------------------------

    if predicted_ph < 6.5:
        ph_status = "Low pH"

    elif predicted_ph <= 8.5:
        ph_status = "Normal pH"

    else:
        ph_status = "High pH"


    if predicted_tds < 300:
        tds_status = "Low / Acceptable TDS"

    elif predicted_tds <= 500:
        tds_status = "Elevated TDS"

    else:
        tds_status = "High TDS"


    # --------------------------------------------------------
    # 8. Generate recommendations
    # --------------------------------------------------------

    recommendations = []
    lab_tests = []

    # pH recommendations

    if predicted_ph > 8.5:

        recommendations.append(
            "Water has an elevated estimated pH. "
            "Laboratory pH testing is recommended before consumption."
        )

        lab_tests.append(
            "Laboratory pH test"
        )

    elif predicted_ph < 6.5:

        recommendations.append(
            "Water has a low estimated pH. "
            "Confirm using a calibrated pH meter or laboratory test."
        )

        lab_tests.append(
            "Laboratory pH test"
        )

    else:

        lab_tests.append(
            "Routine pH verification"
        )


    # TDS recommendations

    if predicted_tds > 500:

        recommendations.append(
            "Estimated TDS is high. "
            "Further chemical analysis and appropriate water treatment "
            "are recommended before consumption."
        )

        lab_tests.append(
            "TDS / electrical conductivity test"
        )

    elif predicted_tds > 300:

        recommendations.append(
            "Estimated TDS is moderately elevated. "
            "Filtration and laboratory verification are recommended."
        )

        lab_tests.append(
            "TDS / electrical conductivity test"
        )

    else:

        recommendations.append(
            "Estimated TDS is relatively low."
        )

        lab_tests.append(
            "Routine TDS verification"
        )


    # Visual turbidity

    if visual_turbidity > 0.40:

        recommendations.append(
            "The image shows relatively high visual turbidity. "
            "Sediment filtration and laboratory turbidity testing "
            "should be considered."
        )

        lab_tests.append(
            "Turbidity test"
        )

    elif visual_turbidity > 0.25:

        recommendations.append(
            "Moderate visual turbidity is detected. "
            "Basic filtration may be appropriate, followed by testing."
        )

        lab_tests.append(
            "Turbidity test"
        )

    else:

        recommendations.append(
            "Low visual turbidity is estimated from the image."
        )


    # --------------------------------------------------------
    # 9. Final result
    # --------------------------------------------------------

    result = {

        "image": os.path.basename(image_path),

        "estimated_ph": round(
            predicted_ph,
            2
        ),

        "estimated_tds": round(
            predicted_tds,
            2
        ),

        "estimated_temperature": round(
            predicted_temp,
            2
        ),

        "visual_turbidity_index": round(
            visual_turbidity,
            4
        ),

        "particle_count": particle_count,

        "brightness": round(
            brightness,
            2
        ),

        "ph_status": ph_status,

        "tds_status": tds_status,

        "recommendations": recommendations,

        "lab_tests": list(dict.fromkeys(lab_tests))
    }

    return result


# ============================================================
# COMMAND LINE INTERFACE
# ============================================================

if __name__ == "__main__":

    if len(sys.argv) < 2:

        print(
            "\nUsage:"
        )

        print(
            "python predict_mendeley.py <image_path>"
        )

        print(
            "\nExample:"
        )

        print(
            r'python predict_mendeley.py "../Pond_Dataset/images/pond_001.jpg"'
        )

        sys.exit(1)


    image_path = sys.argv[1]

    if not os.path.exists(image_path):

        print(
            f"\n[-] Image not found: {image_path}"
        )

        sys.exit(1)


    try:

        result = predict_water_parameters(
            image_path
        )

        print("\n")
        print("=" * 60)
        print("AQUAVISION WATER QUALITY ESTIMATION")
        print("=" * 60)

        print(
            f"Image: {result['image']}"
        )

        print(
            f"\nEstimated pH:"
            f" {result['estimated_ph']}"
        )

        print(
            f"pH Status:"
            f" {result['ph_status']}"
        )

        print(
            f"\nEstimated TDS:"
            f" {result['estimated_tds']} mg/L"
        )

        print(
            f"TDS Status:"
            f" {result['tds_status']}"
        )

        print(
            f"\nEstimated Temperature:"
            f" {result['estimated_temperature']} °C"
        )

        print(
            f"\nVisual Turbidity Index:"
            f" {result['visual_turbidity_index']}"
        )

        print(
            f"Particle Count:"
            f" {result['particle_count']}"
        )

        print("\n")
        print("-" * 60)
        print("RECOMMENDATIONS")
        print("-" * 60)

        for i, recommendation in enumerate(
            result["recommendations"],
            start=1
        ):

            print(
                f"{i}. {recommendation}"
            )


        print("\n")
        print("-" * 60)
        print("RECOMMENDED LAB TESTS")
        print("-" * 60)

        for i, test in enumerate(
            result["lab_tests"],
            start=1
        ):

            print(
                f"{i}. {test}"
            )


        print("\n")
        print("=" * 60)

    except Exception as e:

        print(
            f"\n[-] Prediction failed:"
        )

        print(e)

        sys.exit(1)