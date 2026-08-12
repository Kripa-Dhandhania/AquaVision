import os
import cv2
import numpy as np
import pandas as pd

from PIL import Image
try:
    from tqdm import tqdm
except ImportError:
    def tqdm(iterable, *args, **kwargs):
        return iterable
from skimage.feature import local_binary_pattern, graycomatrix, graycoprops



# ============================================================
# PATH CONFIGURATION
# ============================================================

# This file is inside:
# backend/ml/feature_extraction_mendeley.py
#
# Therefore:
# backend/ml/ -> backend/
# backend/ -> Pond_Dataset/

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.dirname(SCRIPT_DIR)

DATASET_DIR = os.path.join(BACKEND_DIR, "Pond_Dataset")

CSV_PATH = os.path.join(
    DATASET_DIR,
    "pond_dataset.csv"
)

IMAGE_DIR = os.path.join(
    DATASET_DIR,
    "images"
)

OUTPUT_CSV = os.path.join(
    SCRIPT_DIR,
    "extracted_pond_features.csv"
)


# ============================================================
# FEATURE EXTRACTION SETTINGS
# ============================================================

IMAGE_SIZE = (256, 256)

RADIUS = 1
N_POINTS = 8 * RADIUS


# ============================================================
# IMAGE LOADING
# ============================================================

def load_image(image_path):
    """
    Load an image using OpenCV.

    If OpenCV cannot read the image, PIL is used as a fallback.
    This also helps with paths containing special/unicode characters.
    """

    image = cv2.imread(image_path)

    if image is not None:
        return image

    try:
        pil_image = Image.open(image_path).convert("RGB")

        image = cv2.cvtColor(
            np.array(pil_image),
            cv2.COLOR_RGB2BGR
        )

        return image

    except Exception:
        return None


# ============================================================
# FIND IMAGE FILE
# ============================================================

def find_image_file(image_name):
    """
    Finds the corresponding image inside Pond_Dataset/images.

    The CSV may contain:
        pond_001
    or:
        pond_001.jpg

    This function supports both.
    """

    image_name = str(image_name).strip()

    # If CSV already contains an extension
    direct_path = os.path.join(
        IMAGE_DIR,
        image_name
    )

    if os.path.isfile(direct_path):
        return direct_path

    # Try common image extensions
    extensions = [
        ".jpg",
        ".jpeg",
        ".png",
        ".JPG",
        ".JPEG",
        ".PNG"
    ]

    for extension in extensions:

        candidate = os.path.join(
            IMAGE_DIR,
            image_name + extension
        )

        if os.path.isfile(candidate):
            return candidate

    # If the CSV contains a different extension,
    # search by filename stem.
    stem = os.path.splitext(image_name)[0]

    for filename in os.listdir(IMAGE_DIR):

        filename_stem = os.path.splitext(filename)[0]

        if filename_stem.lower() == stem.lower():

            candidate = os.path.join(
                IMAGE_DIR,
                filename
            )

            if os.path.isfile(candidate):
                return candidate

    return None


# ============================================================
# FEATURE EXTRACTION
# ============================================================

def extract_features(image_path):
    """
    Extract visual computer-vision features from one image.

    Features extracted:

    1. Particle Count
    2. Brightness
    3. Contrast
    4. Edge Density
    5. LBP Texture
    6. Mean Hue
    7. Mean Saturation
    8. Mean Value
    9. Laplacian Variance
    10. Entropy
    11-13. Mean RGB
    14-16. Standard Deviation RGB
    17-20. GLCM features

    A visual turbidity index is also calculated, but it is
    NOT treated as laboratory-measured turbidity.
    """

    # --------------------------------------------------------
    # Load image
    # --------------------------------------------------------

    image = load_image(image_path)

    if image is None:
        raise ValueError(
            f"Could not read image: {image_path}"
        )

    # --------------------------------------------------------
    # Resize
    # --------------------------------------------------------

    image = cv2.resize(
        image,
        IMAGE_SIZE,
        interpolation=cv2.INTER_AREA
    )

    # --------------------------------------------------------
    # Convert color spaces
    # --------------------------------------------------------

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    hsv = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2HSV
    )


    # ========================================================
    # 1. PARTICLE COUNT
    # ========================================================

    blur = cv2.GaussianBlur(
        gray,
        (5, 5),
        0
    )

    threshold = cv2.threshold(
        blur,
        0,
        255,
        cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
    )[1]

    contours, _ = cv2.findContours(
        threshold,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE
    )

    # Ignore extremely tiny contours/noise
    particle_count = sum(
        1
        for contour in contours
        if cv2.contourArea(contour) > 40
    )


    # ========================================================
    # 2. BRIGHTNESS
    # ========================================================

    brightness = float(
        np.mean(gray)
    )


    # ========================================================
    # 3. CONTRAST
    # ========================================================

    contrast = float(
        np.std(gray)
    )


    # ========================================================
    # 4. EDGE DENSITY
    # ========================================================

    edges = cv2.Canny(
        gray,
        100,
        200
    )

    edge_density = float(
        np.sum(edges > 0) / edges.size
    )


    # ========================================================
    # 5. LBP TEXTURE
    # ========================================================

    lbp = local_binary_pattern(
        gray,
        N_POINTS,
        RADIUS,
        method="uniform"
    )

    histogram, _ = np.histogram(
        lbp.ravel(),
        bins=np.arange(
            0,
            N_POINTS + 3
        ),
        range=(
            0,
            N_POINTS + 2
        )
    )

    histogram = histogram.astype(float)

    histogram /= (
        histogram.sum() + 1e-6
    )

    texture = float(
        np.std(histogram)
    )


    # ========================================================
    # 6. GLCM TEXTURE
    # ========================================================

    gray_uint8 = gray.astype(
        np.uint8
    )

    glcm = graycomatrix(
        gray_uint8,
        distances=[1],
        angles=[0],
        levels=256,
        symmetric=True,
        normed=True
    )

    glcm_contrast = float(
        graycoprops(
            glcm,
            "contrast"
        )[0, 0]
    )

    glcm_correlation = float(
        graycoprops(
            glcm,
            "correlation"
        )[0, 0]
    )

    glcm_energy = float(
        graycoprops(
            glcm,
            "energy"
        )[0, 0]
    )

    glcm_homogeneity = float(
        graycoprops(
            glcm,
            "homogeneity"
        )[0, 0]
    )


    # ========================================================
    # 7. HSV COLOR FEATURES
    # ========================================================

    mean_hue = float(
        np.mean(hsv[:, :, 0])
    )

    mean_sat = float(
        np.mean(hsv[:, :, 1])
    )

    mean_val = float(
        np.mean(hsv[:, :, 2])
    )


    # ========================================================
    # 8. LAPLACIAN VARIANCE
    # ========================================================

    lap_var = float(
        cv2.Laplacian(
            gray,
            cv2.CV_64F
        ).var()
    )


    # ========================================================
    # 9. IMAGE ENTROPY
    # ========================================================

    histogram_gray = cv2.calcHist(
        [gray],
        [0],
        None,
        [256],
        [0, 256]
    )

    histogram_gray /= (
        histogram_gray.sum() + 1e-10
    )

    entropy = float(
        -np.sum(
            histogram_gray
            * np.log2(
                histogram_gray + 1e-10
            )
        )
    )


    # ========================================================
    # 10. RGB FEATURES
    # ========================================================

    blue = image[:, :, 0]
    green = image[:, :, 1]
    red = image[:, :, 2]

    mean_r = float(np.mean(red))
    mean_g = float(np.mean(green))
    mean_b = float(np.mean(blue))

    std_r = float(np.std(red))
    std_g = float(np.std(green))
    std_b = float(np.std(blue))


    # ========================================================
    # 11. VISUAL TURBIDITY INDEX
    # ========================================================
    #
    # IMPORTANT:
    # This is NOT laboratory-measured turbidity in NTU.
    #
    # It is simply a visual indicator calculated from image
    # characteristics.
    #
    # We keep it for possible analysis, but we should not
    # present it as actual measured turbidity.
    # ========================================================

    raw_visual_turbidity = (
        (particle_count / 100.0)
        + (1.0 - brightness / 255.0)
        + edge_density
    ) / 3.0

    visual_turbidity_index = float(
        np.clip(
            raw_visual_turbidity,
            0.0,
            1.0
        )
    )


    # ========================================================
    # RETURN FEATURES
    # ========================================================

    return {

        "Particle Count":
            particle_count,

        "Brightness":
            round(brightness, 2),

        "Contrast":
            round(contrast, 2),

        "Edge Density":
            round(edge_density, 4),

        "Texture":
            round(texture, 4),

        "Mean_hue":
            round(mean_hue, 2),

        "Mean_sat":
            round(mean_sat, 2),

        "Mean_val":
            round(mean_val, 2),

        "Lap_var":
            round(lap_var, 2),

        "Entropy":
            round(entropy, 4),

        "Mean_R":
            round(mean_r, 2),

        "Mean_G":
            round(mean_g, 2),

        "Mean_B":
            round(mean_b, 2),

        "Std_R":
            round(std_r, 2),

        "Std_G":
            round(std_g, 2),

        "Std_B":
            round(std_b, 2),

        "GLCM_Contrast":
            round(glcm_contrast, 4),

        "GLCM_Correlation":
            round(glcm_correlation, 4),

        "GLCM_Energy":
            round(glcm_energy, 4),

        "GLCM_Homogeneity":
            round(glcm_homogeneity, 4),

        "Visual_Turbidity_Index":
            round(visual_turbidity_index, 4)
    }


# ============================================================
# MAIN DATASET PROCESSING
# ============================================================

def main():

    print("=" * 60)
    print("AQUAVISION - MENDELEY DATASET FEATURE EXTRACTION")
    print("=" * 60)

    # --------------------------------------------------------
    # Check dataset paths
    # --------------------------------------------------------

    print(f"\nDataset directory:")
    print(DATASET_DIR)

    print(f"\nCSV:")
    print(CSV_PATH)

    print(f"\nImage directory:")
    print(IMAGE_DIR)

    print(f"\nOutput:")
    print(OUTPUT_CSV)


    if not os.path.exists(CSV_PATH):

        raise FileNotFoundError(
            f"\nCSV file not found:\n{CSV_PATH}"
        )

    if not os.path.exists(IMAGE_DIR):

        raise FileNotFoundError(
            f"\nImage directory not found:\n{IMAGE_DIR}"
        )


    # --------------------------------------------------------
    # Load metadata
    # --------------------------------------------------------

    print("\n[1/4] Loading metadata...")

    metadata = pd.read_csv(
        CSV_PATH
    )

    print(
        f"Loaded {len(metadata)} metadata rows."
    )

    print(
        "\nColumns found:"
    )

    print(
        metadata.columns.tolist()
    )


    # --------------------------------------------------------
    # Verify required columns
    # --------------------------------------------------------

    required_columns = [
        "Pond_Label",
        "Temp",
        "TDS",
        "pH",
        "State",
        "images"
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in metadata.columns
    ]

    if missing_columns:

        raise ValueError(
            "\nMissing required columns: "
            + str(missing_columns)
            + "\n\nExpected columns:\n"
            + str(required_columns)
        )


    # --------------------------------------------------------
    # Dataset information
    # --------------------------------------------------------

    print("\nDataset summary:")
    print("-" * 60)

    print(
        f"Number of rows: "
        f"{len(metadata)}"
    )

    print(
        f"Number of ponds: "
        f"{metadata['Pond_Label'].nunique()}"
    )

    print(
        f"Number of unique images: "
        f"{metadata['images'].nunique()}"
    )

    print(
        f"Number of states: "
        f"{metadata['State'].nunique()}"
    )

    print("\nState distribution:")

    print(
        metadata["State"].value_counts()
    )


    # --------------------------------------------------------
    # Feature extraction
    # --------------------------------------------------------

    print("\n[2/4] Extracting image features...")
    print("-" * 60)

    all_features = []

    successful = 0
    failed = 0

    for index, row in tqdm(
        metadata.iterrows(),
        total=len(metadata),
        desc="Processing images"
    ):

        image_name = str(
            row["images"]
        ).strip()

        image_path = find_image_file(
            image_name
        )

        if image_path is None:

            print(
                f"\n[WARNING] Image not found: "
                f"{image_name}"
            )

            failed += 1
            continue


        try:

            visual_features = extract_features(
                image_path
            )

            # ------------------------------------------------
            # Combine metadata + visual features
            # ------------------------------------------------

            result = {

                # Metadata
                "Pond_Label":
                    row["Pond_Label"],

                "Image":
                    image_name,

                "Temp":
                    row["Temp"],

                "TDS":
                    row["TDS"],

                "pH":
                    row["pH"],

                "State":
                    row["State"],

            }

            # Add visual features
            result.update(
                visual_features
            )

            all_features.append(
                result
            )

            successful += 1

        except Exception as error:

            print(
                f"\n[ERROR] "
                f"{image_name}: "
                f"{error}"
            )

            failed += 1


    # --------------------------------------------------------
    # Check results
    # --------------------------------------------------------

    print("\n[3/4] Creating output dataset...")
    print("-" * 60)

    if not all_features:

        raise RuntimeError(
            "No images were successfully processed."
        )


    feature_df = pd.DataFrame(
        all_features
    )


    # --------------------------------------------------------
    # Arrange columns
    # --------------------------------------------------------

    column_order = [

        # Identification / metadata
        "Pond_Label",
        "Image",
        "Temp",
        "TDS",
        "pH",
        "State",

        # Visual features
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

        # Visual indicator
        "Visual_Turbidity_Index"
    ]


    feature_df = feature_df[
        column_order
    ]


    # --------------------------------------------------------
    # Save CSV
    # --------------------------------------------------------

    feature_df.to_csv(
        OUTPUT_CSV,
        index=False
    )


    # --------------------------------------------------------
    # Final report
    # --------------------------------------------------------

    print("\n[4/4] Feature extraction completed!")
    print("=" * 60)

    print(
        f"Successful images : {successful}"
    )

    print(
        f"Failed images     : {failed}"
    )

    print(
        f"Total output rows  : {len(feature_df)}"
    )

    print(
        f"\nOutput saved to:"
    )

    print(
        OUTPUT_CSV
    )


    print("\nFirst 5 rows:")
    print(
        feature_df.head()
    )


    print("\nOutput columns:")
    print(
        feature_df.columns.tolist()
    )

    print("\nState distribution in extracted dataset:")
    print(
        feature_df["State"].value_counts()
    )

    print("\nDone.")


# ============================================================
# RUN SCRIPT
# ============================================================

if __name__ == "__main__":
    main()