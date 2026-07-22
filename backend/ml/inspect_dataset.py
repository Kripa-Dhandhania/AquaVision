import pandas as pd

# Load the dataset
df = pd.read_csv("extracted_features.csv")

# Basic information
print("=== Dataset Info ===")
print(df.info())

print("\n=== Missing Values ===")
print(df.isnull().sum())

print("\n=== Duplicate Rows ===")
print(df.duplicated().sum())

print("\n=== Class Distribution ===")
print(df["Label"].value_counts())

print("\n=== Summary Statistics ===")
print(df.describe())