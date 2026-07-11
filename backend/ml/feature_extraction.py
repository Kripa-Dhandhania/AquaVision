import os
import cv2
import numpy as np
import pandas as pd

from tqdm import tqdm
from skimage.feature import (
    local_binary_pattern,
    graycomatrix,
    graycoprops
)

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

        particle_count = 0

        for cnt in contours:
            area = cv2.contourArea(cnt)

            if area > 40:      # experiment with 30–80
                particle_count += 1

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

        (hist, _) = np.histogram(
            lbp.ravel(),
            bins=np.arange(0, N_POINTS + 3),
            range=(0, N_POINTS + 2)
        )

        hist = hist.astype("float")
        hist /= (hist.sum() + 1e-6)

        texture = np.std(hist)

        # ------------------------------------
        # GLCM Texture Features
        # ------------------------------------

        gray_uint8 = gray.astype(np.uint8)

        glcm = graycomatrix(
            gray_uint8,
            distances=[1],
            angles=[0],
            levels=256,
            symmetric=True,
            normed=True
        )

        glcm_contrast = graycoprops(
            glcm,
            "contrast"
        )[0,0]

        glcm_correlation = graycoprops(
            glcm,
            "correlation"
        )[0,0]

        glcm_energy = graycoprops(
            glcm,
            "energy"
        )[0,0]

        glcm_homogeneity = graycoprops(
            glcm,
            "homogeneity"
        )[0,0]

        # ------------------------------------
        # 7. Color Analysis
        # ------------------------------------

        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        mean_hue = np.mean(hsv[:,:,0])

        mean_sat = np.mean(hsv[:,:,1])

        mean_val = np.mean(hsv[:,:,2])

        lap_var = cv2.Laplacian(gray, cv2.CV_64F).var()

        hist = cv2.calcHist([gray],[0],None,[256],[0,256])

        hist /= hist.sum()

        entropy = -np.sum(hist*np.log2(hist+1e-10))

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
        # RGB Color Features
        # ------------------------------------

        # OpenCV uses BGR format

        blue = image[:,:,0]
        green = image[:,:,1]
        red = image[:,:,2]

        mean_r = np.mean(red)
        mean_g = np.mean(green)
        mean_b = np.mean(blue)

        std_r = np.std(red)
        std_g = np.std(green)
        std_b = np.std(blue)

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

        round(turbidity,4),

        round(mean_hue,2),
        round(mean_sat,2),
        round(mean_val,2),

        round(lap_var,2),
        round(entropy,4),

        round(mean_r,2),
        round(mean_g,2),
        round(mean_b,2),

        round(std_r,2),
        round(std_g,2),
        round(std_b,2),

        round(glcm_contrast,4),
        round(glcm_correlation,4),
        round(glcm_energy,4),
        round(glcm_homogeneity,4),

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

    "Label"
]

df = pd.DataFrame(features, columns=columns)

df.to_csv(OUTPUT_CSV, index=False)

print(df.head())

print("\nFeature extraction completed.")

print(f"Dataset saved to {OUTPUT_CSV}")