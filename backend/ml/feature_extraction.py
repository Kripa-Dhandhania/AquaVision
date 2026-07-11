import os
import cv2
import numpy as np
import pandas as pd

from tqdm import tqdm
from skimage.feature import local_binary_pattern

# ----------------------------
# SETTINGS
# ----------------------------

DATASET_PATH = "../Dataset"

OUTPUT_CSV = "extracted_features.csv"

RADIUS = 1
N_POINTS = 8 * RADIUS

features = []

# ----------------------------
# LOOP THROUGH LABEL FOLDERS
# ----------------------------

labels = [
    "clean water",
    "turbid water",
    "highly polluted water"
]
label_map = {
    "clean water": "Clean",
    "turbid water": "Turbid",
    "highly polluted water": "Polluted"
}

for folder_name, label in label_map.items():

    folder = os.path.join(DATASET_PATH, folder_name)

    for image_name in tqdm(os.listdir(folder), desc=label):

        image_path = os.path.join(folder, image_name)

        image = cv2.imread(image_path)

        if image is None:
            continue

        image = cv2.resize(image, (256, 256))

        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # ------------------------------------
        # 1. Particle Count
        # ------------------------------------

        blur = cv2.GaussianBlur(gray, (5,5), 0)

        thresh = cv2.threshold(
            blur,
            0,
            255,
            cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
        )[1]

        contours, _ = cv2.findContours(
            thresh,
            cv2.RETR_EXTERNAL,
            cv2.CHAIN_APPROX_SIMPLE
        )

        particle_count = len(contours)

        # ------------------------------------
        # 2. Brightness
        # ------------------------------------

        brightness = np.mean(gray)

        # ------------------------------------
        # 3. Contrast
        # ------------------------------------

        contrast = np.std(gray)

        # ------------------------------------
        # 4. Edge Density
        # ------------------------------------

        edges = cv2.Canny(gray, 100, 200)

        edge_density = np.sum(edges > 0) / edges.size

        # ------------------------------------
        # 5. Texture (LBP)
        # ------------------------------------

        lbp = local_binary_pattern(
            gray,
            N_POINTS,
            RADIUS,
            method="uniform"
        )

        texture = np.mean(lbp)

        # ------------------------------------
        # 6. Turbidity Score
        # ------------------------------------

        turbidity = (
            (particle_count / 100)
            + (1 - brightness / 255)
            + edge_density
        ) / 3

        turbidity = round(min(turbidity, 1), 3)

        # ------------------------------------
        # SAVE FEATURES
        # ------------------------------------

        features.append([
            image_name,
            particle_count,
            round(brightness,2),
            round(contrast,2),
            round(edge_density,4),
            round(texture,4),
            turbidity,
            label
        ])

# ----------------------------
# CREATE DATAFRAME
# ----------------------------

columns = [
    "Image",
    "Particle Count",
    "Brightness",
    "Contrast",
    "Edge Density",
    "Texture",
    "Turbidity",
    "Label"
]

df = pd.DataFrame(features, columns=columns)

df.to_csv(OUTPUT_CSV, index=False)

print(df.head())

print("\nFeature extraction completed.")

print(f"Dataset saved to {OUTPUT_CSV}")