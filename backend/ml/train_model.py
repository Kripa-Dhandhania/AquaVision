import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib

# Load dataset
df = pd.read_csv("extracted_features.csv")

# Features and labels
X = df.drop(columns=["Image", "Label"])
y = df["Label"]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print(f"Training samples: {len(X_train)}")
print(f"Testing samples: {len(X_test)}")

# Create Random Forest model
model = RandomForestClassifier(
    n_estimators=500,
    max_depth=8,
    min_samples_split=5,
    min_samples_leaf=3,
    class_weight="balanced",
    random_state=42
)

# Train model
model.fit(X_train, y_train)

# Save everything needed for evaluation/prediction
joblib.dump(model, "model_tuned1.pkl")
joblib.dump((X_test, y_test), "test_data.pkl")

feature_columns = X.columns.tolist()
joblib.dump(feature_columns, "feature_columns.pkl")

from sklearn.model_selection import cross_val_score

scores = cross_val_score(
    model,
    X,
    y,
    cv=5
)

print(scores)
print(scores.mean())

print("Model trained successfully!")
print("Saved as model.pkl")