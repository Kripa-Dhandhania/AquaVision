import cv2
import numpy as np
from PIL import Image

def extract_features(image_path):
    """
    Extracts computer vision features from a water sample image.
    Returns a dictionary of raw metrics:
    - turbidity (NTU)
    - particle_count (integer)
    - brightness (0-100 scale)
    - color_variance (TCU)
    - suspended_solids (mg/L)
    """
    # Load image using OpenCV
    img = cv2.imread(image_path)
    if img is None:
        # Fallback using PIL if OpenCV fails to read directly
        pil_img = Image.open(image_path).convert('RGB')
        img = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)

    # Resize image for consistent feature calculation
    img_resized = cv2.resize(img, (600, 600))
    gray = cv2.cvtColor(img_resized, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(img_resized, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(img_resized, cv2.COLOR_BGR2LAB)

    # 1. Brightness Calculation (0 to 100 scale)
    mean_brightness = float(np.mean(gray)) / 255.0 * 100.0

    # 2. Turbidity Calculation (NTU scale estimate)
    # Higher variance & blurring in gray image -> higher turbidity
    laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
    # Grayscale std dev across region
    gray_std = float(np.std(gray))
    # Normalized turbidity calculation (0.2 NTU for crystal clear, up to 15.0+ NTU for turbid)
    # Clear water has low local variance in intensity and clean edges
    raw_turbidity = (gray_std * 0.15) + (100.0 / (laplacian_var + 1.0) * 0.5)
    turbidity = max(0.3, min(20.0, round(raw_turbidity, 2)))

    # 3. Particle Count Detection
    # Apply Gaussian Blur and Adaptive Thresholding to find floating particles/specks
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    thresh = cv2.adaptiveThreshold(
        blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 11, 2
    )
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # Filter contours by size to count visible suspended particles
    particle_contours = [
        c for c in contours 
        if 5 <= cv2.contourArea(c) <= 500
    ]
    particle_count = len(particle_contours)

    # 4. Color Variance (True Color Units - TCU)
    # Measure deviation from pure water neutral tint (a* and b* components in LAB color space)
    a_channel = lab[:, :, 1]
    b_channel = lab[:, :, 2]
    color_dev = float(np.std(a_channel) + np.std(b_channel))
    color_variance = max(1, min(50, int(round(color_dev * 1.2))))

    # 5. Total Suspended Solids (TSS in mg/L)
    suspended_solids = round((turbidity * 2.2) + (particle_count * 0.1), 1)

    return {
        "turbidity": turbidity,
        "particle_count": particle_count,
        "brightness": round(mean_brightness, 1),
        "color_variance": color_variance,
        "suspended_solids": suspended_solids
    }
