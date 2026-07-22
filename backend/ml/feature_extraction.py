import os
import cv2
import numpy as np
import pandas as pd
from PIL import Image
from skimage.feature import local_binary_pattern, graycomatrix, graycoprops

def extract_features(image_path):
    """
    Extracts computer vision features from a single water sample image.
    Returns a dictionary containing all 21 ML feature variables + frontend UI aliases.
    """
    # 1. Load image (supports Unicode paths via PIL fallback)
    img = cv2.imread(image_path)
    if img is None:
        pil_img = Image.open(image_path).convert('RGB')
        img = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

    # Resize to standard 256x256 size for consistent feature calculation
    img_resized = cv2.resize(img, (256, 256))
    gray = cv2.cvtColor(img_resized, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(img_resized, cv2.COLOR_BGR2HSV)

    # 1. Particle Count
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    thresh = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    particle_count = sum(1 for cnt in contours if cv2.contourArea(cnt) > 40)

    # 2. Brightness & Contrast
    brightness = float(np.mean(gray))
    contrast = float(np.std(gray))

    # 3. Edge Density
    edges = cv2.Canny(gray, 100, 200)
    edge_density = float(np.sum(edges > 0) / edges.size)

    # 4. Texture (LBP)
    RADIUS = 1
    N_POINTS = 8 * RADIUS
    lbp = local_binary_pattern(gray, N_POINTS, RADIUS, method="uniform")
    (hist, _) = np.histogram(lbp.ravel(), bins=np.arange(0, N_POINTS + 3), range=(0, N_POINTS + 2))
    hist = hist.astype("float")
    hist /= (hist.sum() + 1e-6)
    texture = float(np.std(hist))

    # 5. GLCM Texture Features
    gray_uint8 = gray.astype(np.uint8)
    glcm = graycomatrix(gray_uint8, distances=[1], angles=[0], levels=256, symmetric=True, normed=True)
    glcm_contrast = float(graycoprops(glcm, "contrast")[0, 0])
    glcm_correlation = float(graycoprops(glcm, "correlation")[0, 0])
    glcm_energy = float(graycoprops(glcm, "energy")[0, 0])
    glcm_homogeneity = float(graycoprops(glcm, "homogeneity")[0, 0])

    # 6. Color Analysis (HSV)
    mean_hue = float(np.mean(hsv[:, :, 0]))
    mean_sat = float(np.mean(hsv[:, :, 1]))
    mean_val = float(np.mean(hsv[:, :, 2]))

    # 7. Laplacian Variance & Entropy
    lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    hist_gray = cv2.calcHist([gray], [0], None, [256], [0, 256])
    hist_gray /= hist_gray.sum()
    entropy = float(-np.sum(hist_gray * np.log2(hist_gray + 1e-10)))

    # 8. Turbidity calculation
    raw_turb = ((particle_count / 100.0) + (1.0 - brightness / 255.0) + edge_density) / 3.0
    turbidity = round(min(max(raw_turb, 0.05), 1.0), 4)

    # 9. RGB Color Features
    blue, green, red = img_resized[:, :, 0], img_resized[:, :, 1], img_resized[:, :, 2]
    mean_r, mean_g, mean_b = float(np.mean(red)), float(np.mean(green)), float(np.mean(blue))
    std_r, std_g, std_b = float(np.std(red)), float(np.std(green)), float(np.std(blue))

    # Calculate UI formatted metrics
    scaled_turbidity_ntu = round(turbidity * 15.0 + (particle_count * 0.1), 2)
    color_var_tcu = max(1, min(50, int(round((std_r + std_g + std_b) / 3.0))))
    suspended_solids = round((scaled_turbidity_ntu * 2.2) + (particle_count * 0.1), 1)

    return {
        # 21 Features matching ML model columns exactly
        "Particle Count": particle_count,
        "Brightness": round(brightness, 2),
        "Contrast": round(contrast, 2),
        "Edge Density": round(edge_density, 4),
        "Texture": round(texture, 4),
        "Turbidity": round(turbidity, 4),
        "Mean_hue": round(mean_hue, 2),
        "Mean_sat": round(mean_sat, 2),
        "Mean_val": round(mean_val, 2),
        "Lap_var": round(lap_var, 2),
        "Entropy": round(entropy, 4),
        "Mean_R": round(mean_r, 2),
        "Mean_G": round(mean_g, 2),
        "Mean_B": round(mean_b, 2),
        "Std_R": round(std_r, 2),
        "Std_G": round(std_g, 2),
        "Std_B": round(std_b, 2),
        "GLCM_Contrast": round(glcm_contrast, 4),
        "GLCM_Correlation": round(glcm_correlation, 4),
        "GLCM_Energy": round(glcm_energy, 4),
        "GLCM_Homogeneity": round(glcm_homogeneity, 4),

        # Aliases for UI & database integration
        "particle_count": particle_count,
        "turbidity": scaled_turbidity_ntu,
        "brightness": round((brightness / 255.0) * 100.0, 1),
        "color_variance": color_var_tcu,
        "suspended_solids": suspended_solids
    }

# ----------------------------
# DATASET BATCH PROCESSING SCRIPT
# ----------------------------
if __name__ == "__main__":
    from tqdm import tqdm
    DATASET_PATH = "../Dataset"
    OUTPUT_CSV = "extracted_features.csv"
    
    label_map = {
        "clean water": "Clean",
        "turbid water": "Turbid",
        "highly polluted water": "Polluted"
    }

    all_extracted_features = []
    print("[+] Extracting features from dataset...")

    for folder_name, label in label_map.items():
        folder = os.path.join(DATASET_PATH, folder_name)
        if not os.path.exists(folder):
            continue

        for image_name in tqdm(os.listdir(folder), desc=label):
            image_path = os.path.join(folder, image_name)
            try:
                feats = extract_features(image_path)
                feats_row = [
                    image_name,
                    feats["Particle Count"],
                    feats["Brightness"],
                    feats["Contrast"],
                    feats["Edge Density"],
                    feats["Texture"],
                    feats["Turbidity"],
                    feats["Mean_hue"],
                    feats["Mean_sat"],
                    feats["Mean_val"],
                    feats["Lap_var"],
                    feats["Entropy"],
                    feats["Mean_R"],
                    feats["Mean_G"],
                    feats["Mean_B"],
                    feats["Std_R"],
                    feats["Std_G"],
                    feats["Std_B"],
                    feats["GLCM_Contrast"],
                    feats["GLCM_Correlation"],
                    feats["GLCM_Energy"],
                    feats["GLCM_Homogeneity"],
                    label
                ]
                all_extracted_features.append(feats_row)
            except Exception as e:
                print(f"Error processing {image_name}: {e}")

    if all_extracted_features:
        columns = [
            "Image", "Particle Count", "Brightness", "Contrast", "Edge Density",
            "Texture", "Turbidity", "Mean_hue", "Mean_sat", "Mean_val",
            "Lap_var", "Entropy", "Mean_R", "Mean_G", "Mean_B",
            "Std_R", "Std_G", "Std_B", "GLCM_Contrast", "GLCM_Correlation",
            "GLCM_Energy", "GLCM_Homogeneity", "Label"
        ]
        df = pd.DataFrame(all_extracted_features, columns=columns)
        df.to_csv(OUTPUT_CSV, index=False)
        print(f"[+] Dataset saved to {OUTPUT_CSV}")