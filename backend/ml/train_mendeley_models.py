import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import GroupShuffleSplit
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
    "mendeley_models"
)

os.makedirs(MODEL_DIR, exist_ok=True)


# ============================================================
# LOAD DATASET
# ============================================================

print("=" * 60)
print("AQUAVISION - MENDELEY MODEL TRAINING")
print("=" * 60)

print("\n[1/6] Loading dataset...")

df = pd.read_csv(DATASET_PATH)

print(f"Dataset shape: {df.shape}")
print(f"Number of ponds: {df['Pond_Label'].nunique()}")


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
# CHECK FEATURES
# ============================================================

print("\n[2/6] Checking features...")

missing_features = [
    col for col in FEATURE_COLUMNS
    if col not in df.columns
]

if missing_features:
    print("\nERROR: Missing features:")
    for feature in missing_features:
        print(" -", feature)
    raise SystemExit(1)

print(f"Visual features available: {len(FEATURE_COLUMNS)}")


# ============================================================
# REMOVE MISSING VALUES
# ============================================================

required_columns = FEATURE_COLUMNS + [
    "pH",
    "TDS",
    "Temp",
    "Pond_Label"
]

df = df.dropna(subset=required_columns).copy()

print(f"Rows after removing missing values: {len(df)}")


# ============================================================
# FEATURES
# ============================================================

X = df[FEATURE_COLUMNS]

groups = df["Pond_Label"]


# ============================================================
# GROUPED TRAIN / TEST SPLIT
# ============================================================

print("\n[3/6] Creating grouped train/test split...")

gss = GroupShuffleSplit(
    n_splits=1,
    test_size=0.20,
    random_state=42
)

train_idx, test_idx = next(
    gss.split(X, groups=groups)
)

X_train = X.iloc[train_idx]
X_test = X.iloc[test_idx]

print(f"Training rows: {len(X_train)}")
print(f"Testing rows:  {len(X_test)}")

train_ponds = df.iloc[train_idx]["Pond_Label"].unique()
test_ponds = df.iloc[test_idx]["Pond_Label"].unique()

print("\nTraining ponds:")
print(sorted(train_ponds))

print("\nTesting ponds:")
print(sorted(test_ponds))

print("\nPond overlap check:")

overlap = set(train_ponds).intersection(
    set(test_ponds)
)

if overlap:
    print("WARNING - Pond leakage detected!")
    print(overlap)
else:
    print("SUCCESS - No pond appears in both train and test.")


# ============================================================
# FUNCTION TO TRAIN REGRESSION MODEL
# ============================================================

def train_regression_model(target):

    print("\n" + "=" * 60)
    print(f"TRAINING MODEL FOR {target}")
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

    print("\nTraining Random Forest...")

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

    # Save model
    model_path = os.path.join(
        MODEL_DIR,
        f"{target.lower()}_model.pkl"
    )

    joblib.dump(
        model,
        model_path
    )

    print(f"\nModel saved:")
    print(model_path)

    return model, predictions, y_test


# ============================================================
# TRAIN pH MODEL
# ============================================================

print("\n[4/6] Training pH model...")

ph_model, ph_predictions, ph_actual = train_regression_model(
    "pH"
)


# ============================================================
# TRAIN TDS MODEL
# ============================================================

print("\n[5/6] Training TDS model...")

tds_model, tds_predictions, tds_actual = train_regression_model(
    "TDS"
)


# ============================================================
# TRAIN TEMPERATURE MODEL
# ============================================================

print("\n[6/6] Training Temperature model...")

temp_model, temp_predictions, temp_actual = train_regression_model(
    "Temp"
)


# ============================================================
# SAVE FEATURE COLUMNS
# ============================================================

feature_path = os.path.join(
    MODEL_DIR,
    "feature_columns.pkl"
)

joblib.dump(
    FEATURE_COLUMNS,
    feature_path
)


# ============================================================
# SAVE TEST RESULTS
# ============================================================

test_results = pd.DataFrame({

    "Pond_Label":
        df.iloc[test_idx]["Pond_Label"].values,

    "Image":
        df.iloc[test_idx]["Image"].values,

    "Actual_pH":
        ph_actual.values,

    "Predicted_pH":
        ph_predictions,

    "Actual_TDS":
        tds_actual.values,

    "Predicted_TDS":
        tds_predictions,

    "Actual_Temp":
        temp_actual.values,

    "Predicted_Temp":
        temp_predictions
})


results_path = os.path.join(
    MODEL_DIR,
    "test_predictions.csv"
)

test_results.to_csv(
    results_path,
    index=False
)


# ============================================================
# FINAL SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("TRAINING COMPLETED")
print("=" * 60)

print("\nModels created:")

print("1. pH model")
print("2. TDS model")
print("3. Temperature model")

print("\nSaved inside:")
print(MODEL_DIR)

print("\nFiles:")
print(" - ph_model.pkl")
print(" - tds_model.pkl")
print(" - temp_model.pkl")
print(" - feature_columns.pkl")
print(" - test_predictions.csv")

print("\nDone!")