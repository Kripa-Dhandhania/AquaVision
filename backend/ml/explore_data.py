import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

# Load dataset
df = pd.read_csv("extracted_features.csv")

# Correlation heatmap
plt.figure(figsize=(8, 6))
sns.heatmap(
    df.drop(columns=["Image", "Label"]).corr(),
    annot=True,
    cmap="coolwarm"
)
plt.title("Feature Correlation Heatmap")
plt.tight_layout()
plt.show()

# Histograms
df.drop(columns=["Image", "Label"]).hist(figsize=(12, 8))
plt.tight_layout()
plt.show()

# Pair plot
sns.pairplot(df, hue="Label")
plt.show()