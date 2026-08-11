import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


# ============================================================
# SETTINGS
# ============================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(
    BASE_DIR,
    "extracted_pond_features.csv"
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "mendeley_models_random"
)

os.makedirs(MODEL_DIR, exist_ok=True)


# ============================================================
# LOAD DATA
# ============================================================

print("=" * 60)
print("AQUAVISION - MENDELEY IMAGE-LEVEL TRAINING")
print("=" * 60)

df = pd.read_csv(DATASET_PATH)

print(f"\nDataset shape: {df.shape}")


# ============================================================
# VISUAL FEATURES ONLY
# ============================================================

FEATURE_COLUMNS = [
    "Particle Count",
    "Brightness",
    "Contrast",
    "Edge Density",
    "Texture",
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
    "GLCM_Homogeneity",
    "Visual_Turbidity_Index"
]


# ============================================================
# PREPARE DATA
# ============================================================

df = df.dropna(
    subset=FEATURE_COLUMNS + ["pH", "TDS", "Temp"]
).copy()

X = df[FEATURE_COLUMNS]


# ============================================================
# TRAIN / TEST SPLIT
# ============================================================

print("\nCreating random image-level train/test split...")

train_idx, test_idx = train_test_split(
    range(len(df)),
    test_size=0.20,
    random_state=42
)

X_train = X.iloc[train_idx]
X_test = X.iloc[test_idx]

print(f"Training images: {len(X_train)}")
print(f"Testing images:  {len(X_test)}")


# ============================================================
# TRAIN FUNCTION
# ============================================================

def train_model(target):

    print("\n" + "=" * 60)
    print(f"TRAINING {target} MODEL")
    print("=" * 60)

    y = df[target]

    y_train = y.iloc[train_idx]
    y_test = y.iloc[test_idx]

    model = RandomForestRegressor(
        n_estimators=500,
        max_depth=10,
        min_samples_split=5,
        min_samples_leaf=2,
        random_state=42,
        n_jobs=-1
    )

    model.fit(
        X_train,
        y_train
    )

    predictions = model.predict(X_test)

    mae = mean_absolute_error(
        y_test,
        predictions
    )

    mse = mean_squared_error(
        y_test,
        predictions
    )

    rmse = mse ** 0.5

    r2 = r2_score(
        y_test,
        predictions
    )

    print("\nRESULTS")
    print("-" * 40)
    print(f"MAE  : {mae:.4f}")
    print(f"MSE  : {mse:.4f}")
    print(f"RMSE : {rmse:.4f}")
    print(f"R²   : {r2:.4f}")

    model_path = os.path.join(
        MODEL_DIR,
        f"{target.lower()}_model.pkl"
    )

    joblib.dump(
        model,
        model_path
    )

    print(f"\nSaved: {model_path}")

    return model, predictions, y_test


# ============================================================
# TRAIN MODELS
# ============================================================

ph_model, ph_pred, ph_actual = train_model("pH")

tds_model, tds_pred, tds_actual = train_model("TDS")

temp_model, temp_pred, temp_actual = train_model("Temp")


# ============================================================
# SAVE FEATURE COLUMNS
# ============================================================

joblib.dump(
    FEATURE_COLUMNS,
    os.path.join(
        MODEL_DIR,
        "feature_columns.pkl"
    )
)


# ============================================================
# SAVE PREDICTIONS
# ============================================================

results = pd.DataFrame({

    "Pond_Label":
        df.iloc[test_idx]["Pond_Label"].values,

    "Image":
        df.iloc[test_idx]["Image"].values,

    "Actual_pH":
        ph_actual.values,

    "Predicted_pH":
        ph_pred,

    "Actual_TDS":
        tds_actual.values,

    "Predicted_TDS":
        tds_pred,

    "Actual_Temp":
        temp_actual.values,

    "Predicted_Temp":
        temp_pred
})

results.to_csv(
    os.path.join(
        MODEL_DIR,
        "test_predictions.csv"
    ),
    index=False
)


print("\n" + "=" * 60)
print("TRAINING COMPLETED")
print("=" * 60)

print("\nModels saved in:")
print(MODEL_DIR)