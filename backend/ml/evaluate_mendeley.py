import os
import joblib
import pandas as pd
import numpy as np

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error,
    r2_score
)

# ============================================================
# PATHS
# ============================================================

MODEL_DIR = "mendeley_models_random"

TEST_FILE = os.path.join(
    MODEL_DIR,
    "test_predictions.csv"
)

# ============================================================
# LOAD TEST PREDICTIONS
# ============================================================

print("\n" + "=" * 60)
print("AQUAVISION - MENDELEY MODEL EVALUATION")
print("=" * 60)

df = pd.read_csv(TEST_FILE)

print(f"\nTest samples: {len(df)}")

# ============================================================
# FUNCTION TO EVALUATE MODEL
# ============================================================

def evaluate_model(actual, predicted, name, unit):

    mae = mean_absolute_error(actual, predicted)

    mse = mean_squared_error(actual, predicted)

    rmse = np.sqrt(mse)

    r2 = r2_score(actual, predicted)

    # Mean Absolute Percentage Error
    # Avoid division by zero
    non_zero = actual != 0

    mape = np.mean(
        np.abs(
            (actual[non_zero] - predicted[non_zero])
            / actual[non_zero]
        )
    ) * 100

    print("\n" + "-" * 60)
    print(f"{name} MODEL")
    print("-" * 60)

    print(f"MAE  : {mae:.4f} {unit}")
    print(f"MSE  : {mse:.4f}")
    print(f"RMSE : {rmse:.4f} {unit}")
    print(f"R²   : {r2:.4f}")
    print(f"MAPE : {mape:.2f}%")

    return {
        "Model": name,
        "MAE": mae,
        "MSE": mse,
        "RMSE": rmse,
        "R2": r2,
        "MAPE": mape
    }


# ============================================================
# EVALUATE ALL THREE MODELS
# ============================================================

results = []

results.append(
    evaluate_model(
        df["Actual_pH"],
        df["Predicted_pH"],
        "pH",
        ""
    )
)

results.append(
    evaluate_model(
        df["Actual_TDS"],
        df["Predicted_TDS"],
        "TDS",
        "mg/L"
    )
)

results.append(
    evaluate_model(
        df["Actual_Temp"],
        df["Predicted_Temp"],
        "Temperature",
        "°C"
    )
)

# ============================================================
# RESULTS TABLE
# ============================================================

results_df = pd.DataFrame(results)

print("\n" + "=" * 60)
print("FINAL MODEL COMPARISON")
print("=" * 60)

print(
    results_df.round(4).to_string(index=False)
)

# ============================================================
# SAVE RESULTS
# ============================================================

output_file = os.path.join(
    MODEL_DIR,
    "evaluation_results.csv"
)

results_df.to_csv(
    output_file,
    index=False
)

print(f"\nEvaluation results saved to:")
print(output_file)

# ============================================================
# SAMPLE PREDICTIONS
# ============================================================

print("\n" + "=" * 60)
print("SAMPLE PREDICTIONS")
print("=" * 60)

sample = df[
    [
        "Pond_Label",
        "Image",
        "Actual_pH",
        "Predicted_pH",
        "Actual_TDS",
        "Predicted_TDS",
        "Actual_Temp",
        "Predicted_Temp"
    ]
].head(10)

print(
    sample.round(2).to_string(index=False)
)

print("\nEvaluation completed successfully!")