def predict_water_quality(features):
    """
    Takes extracted features:
    {
      "turbidity": float,
      "particle_count": int,
      "brightness": float,
      "color_variance": int,
      "suspended_solids": float
    }
    Returns prediction summary:
    - score (0-100)
    - classification ("Clean Water", "Moderately Turbid", "Highly Polluted")
    - confidence (float)
    - tds_min, tds_max, tds_category, tds_remarks
    - recommendations (list of strings)
    - lab_tests (list of dicts with test_name, purpose, priority)
    """
    turbidity = features.get("turbidity", 1.0)
    particles = features.get("particle_count", 0)
    color_var = features.get("color_variance", 5)

    # 1. Calculate Water Quality Score (WQS)
    # 100 is pristine water. Deductions for turbidity, particles, and discolouration.
    turbidity_penalty = min(50, turbidity * 5.0)
    particle_penalty = min(30, particles * 0.5)
    color_penalty = min(20, (color_var - 5) * 1.5) if color_var > 5 else 0

    score = int(round(max(10, 100 - turbidity_penalty - particle_penalty - color_penalty)))

    # 2. Determine Classification & Confidence
    if score >= 85:
        classification = "Clean Water"
        confidence = round(92.0 + (score - 85) * 0.4, 1)
    elif score >= 55:
        classification = "Moderately Turbid"
        confidence = round(88.0 + (score - 55) * 0.2, 1)
    else:
        classification = "Highly Polluted"
        confidence = round(90.0 + (55 - score) * 0.2, 1)

    # 3. Estimate TDS (Total Dissolved Solids) in mg/L
    if classification == "Clean Water":
        tds_min = 120
        tds_max = 220
        tds_category = "Ideal (50-300 mg/L)"
        tds_remarks = "Water TDS is within optimal drinking standards."
    elif classification == "Moderately Turbid":
        tds_min = 320
        tds_max = 480
        tds_category = "Acceptable (300-500 mg/L)"
        tds_remarks = "Slightly elevated TDS. Filtration recommended before drinking."
    else:
        tds_min = 550
        tds_max = 950
        tds_category = "High (>500 mg/L)"
        tds_remarks = "High TDS and particulate matter detected. Not safe for raw consumption."

    # 4. Generate Recommendations
    recommendations = []
    if classification == "Clean Water":
        recommendations.append("✓ Water quality is excellent and safe for general domestic use.")
        recommendations.append("✓ Minimal suspended solids and turbidity detected.")
        recommendations.append("✓ Continue monitoring with regular periodic testing.")
    elif classification == "Moderately Turbid":
        recommendations.append("⚠ Use standard sediment / carbon block filtration before consumption.")
        recommendations.append("⚠ Boil water or use UV disinfection if using for drinking.")
        recommendations.append("⚠ Inspect sample storage container and source piping for debris.")
    else:
        recommendations.append("🚨 DO NOT DRINK without multi-stage Reverse Osmosis (RO) filtration.")
        recommendations.append("🚨 High level of suspended particulate matter and turbidity detected.")
        recommendations.append("🚨 Immediate professional laboratory water analysis is strongly recommended.")

    # 5. Lab Test Recommendations
    lab_tests = []
    if classification != "Clean Water":
        lab_tests.append({
            "test_name": "Microbiological & Coliform Analysis",
            "purpose": "Screen for bacterial contamination (E. coli / Total Coliforms).",
            "priority": "High" if classification == "Highly Polluted" else "Medium"
        })
        lab_tests.append({
            "test_name": "Heavy Metal Spectroscopy (Lead, Arsenic, Iron)",
            "purpose": "Verify presence of toxic metallic compounds in discolored samples.",
            "priority": "High" if color_var > 15 else "Medium"
        })
    else:
        lab_tests.append({
            "test_name": "Standard Mineral Profile Test",
            "purpose": "Routine baseline measurement for Calcium, Magnesium, and pH.",
            "priority": "Low"
        })

    return {
        "score": score,
        "classification": classification,
        "confidence": confidence,
        "tds_min": tds_min,
        "tds_max": tds_max,
        "tds_category": tds_category,
        "tds_remarks": tds_remarks,
        "recommendations": recommendations,
        "lab_tests": lab_tests
    }
