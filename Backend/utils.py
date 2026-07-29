import tensorflow as tf
import numpy as np
import cv2
from PIL import Image
import base64
from io import BytesIO
from pathlib import Path
from keras import saving
import logging

# Set up logging
logger = logging.getLogger(__name__)

# ============================================================================
# CRITICAL: STANDARDIZED IMAGE SIZE - ALL MODELS USE 256x256
# ============================================================================
TARGET_SIZE = (256, 256)

# Decorator for custom Swish
@saving.register_keras_serializable()
def swish(x, beta=1.0):
    return tf.keras.activations.swish(x, beta=beta)

# Define FixedDropout for EfficientNet compatibility
class FixedDropout(tf.keras.layers.Dropout):
    def _get_noise_shape(self, inputs):
        if self.noise_shape is None:
            return self.noise_shape
        symbolic_shape = tf.keras.backend.shape(inputs)
        noise_shape = [symbolic_shape[axis] if shape is None else shape 
                       for axis, shape in enumerate(self.noise_shape)]
        return tuple(noise_shape)

# Paths and model loading
MODEL_DIR = Path("models")
CLASS_NAMES = ["glioma", "meningioma", "no_tumor", "pituitary_tumor"]

# Custom objects for all models
custom_objects = {
    'swish': tf.keras.activations.swish,
    'FixedDropout': FixedDropout
}

# Load EfficientNet
efficientnet_model = None
try:
    efficientnet_model = tf.keras.models.load_model(
        MODEL_DIR / "efficientnet_extended.h5",
        custom_objects=custom_objects,
        compile=False
    )
    print("✅ EfficientNet loaded successfully!")
except Exception as e:
    print(f"❌ EfficientNet load failed: {e}")
    logger.error(f"EfficientNet load failed: {e}")

# Load ResNet
resnet_model = None
try:
    resnet_model = tf.keras.models.load_model(
        MODEL_DIR / "resnet_finetuned.h5",
        custom_objects=custom_objects,
        compile=False
    )
    print("✅ ResNet loaded successfully!")
except Exception as e:
    print(f"❌ ResNet load failed: {e}")
    logger.error(f"ResNet load failed: {e}")

# Load Segmentation with fallback paths
SEGMENTATION_MODEL_PATHS = [
    MODEL_DIR / "brain_tumor_segmentation_model.h5",
    MODEL_DIR / "brain_tumor_segmentation_model.keras",
    Path("../Final_Ensemble_model/brain_tumor_segmentation_model.h5"),
    Path("../Final_Ensemble_model/brain_tumor_segmentation_model.keras"),
]
segmentation_model = None
for path in SEGMENTATION_MODEL_PATHS:
    if path.exists():
        try:
            segmentation_model = tf.keras.models.load_model(
                path,
                custom_objects=custom_objects,
                compile=False
            )
            print(f"✅ Segmentation loaded from: {path}")
            break
        except Exception as e:
            print(f"⚠️ Failed to load from {path}: {e}")
            logger.warning(f"Failed to load segmentation from {path}: {e}")
            continue

if segmentation_model is None:
    print("⚠️ Segmentation model not found/loaded - features disabled")
    logger.warning("Segmentation model not loaded")

# ============================================================================
# BRAIN REGIONS - Scaled for 256x256
# ============================================================================
BRAIN_REGIONS = {
    "frontal_lobe": {"y": (0, 100), "x": (60, 210), "color": (255, 100, 100)},
    "parietal_lobe": {"y": (0, 100), "x": (210, 256), "color": (100, 255, 100)},
    "temporal_lobe": {"y": (100, 195), "x": (35, 115), "color": (100, 100, 255)},
    "occipital_lobe": {"y": (100, 195), "x": (210, 256), "color": (255, 255, 100)},
    "cerebellum": {"y": (195, 256), "x": (60, 210), "color": (255, 100, 255)},
    "brainstem": {"y": (195, 256), "x": (105, 160), "color": (100, 255, 255)},
    "pituitary_region": {"y": (115, 160), "x": (105, 160), "color": (255, 150, 0)}
}

# Tumor characteristics
TUMOR_CHARACTERISTICS = {
    "glioma": {
        "growth_risk": "High - Aggressive growth pattern",
        "urgency": "Urgent evaluation required",
        "typical_regions": ["frontal_lobe", "temporal_lobe", "parietal_lobe"],
        "symptoms": ["Headaches", "Seizures", "Memory loss", "Personality changes"],
        "treatment_urgency": "Immediate neurosurgical consultation needed",
        "prognosis_factors": ["Grade", "Location", "Patient age", "Molecular markers"]
    },
    "meningioma": {
        "growth_risk": "Low to Moderate - Typically slow-growing",
        "urgency": "Routine follow-up recommended",
        "typical_regions": ["cerebellum", "parietal_lobe", "frontal_lobe"],
        "symptoms": ["Headaches", "Vision changes", "Hearing loss", "Seizures"],
        "treatment_urgency": "Monitoring recommended, surgery if symptomatic",
        "prognosis_factors": ["Size", "Location", "Growth rate", "Age"]
    },
    "pituitary_tumor": {
        "growth_risk": "Low - Usually benign",
        "urgency": "Endocrine evaluation needed",
        "typical_regions": ["pituitary_region"],
        "symptoms": ["Hormonal imbalances", "Vision changes", "Headaches", "Fatigue"],
        "treatment_urgency": "Endocrinology consultation within 2 weeks",
        "prognosis_factors": ["Size", "Hormone secretion", "Vision impact"]
    },
    "no_tumor": {
        "growth_risk": "None",
        "urgency": "No immediate action needed",
        "typical_regions": [],
        "symptoms": [],
        "treatment_urgency": "Regular health monitoring",
        "prognosis_factors": []
    }
}

# Symptom mapping
SYMPTOM_MAPPING = {
    "headache": {
        "keywords": ["headache", "head pain", "migraine"],
        "tumor_correlation": {
            "glioma": 0.7,
            "meningioma": 0.6,
            "pituitary_tumor": 0.5,
            "no_tumor": 0.2
        }
    },
    "vision_changes": {
        "keywords": ["blurred vision", "double vision", "vision loss"],
        "tumor_correlation": {
            "glioma": 0.5,
            "meningioma": 0.4,
            "pituitary_tumor": 0.8,
            "no_tumor": 0.1
        }
    },
    "hormonal_issues": {
        "keywords": ["hormonal imbalance", "menstrual irregularity"],
        "tumor_correlation": {
            "glioma": 0.1,
            "meningioma": 0.1,
            "pituitary_tumor": 0.9,
            "no_tumor": 0.2
        }
    },
    "seizures": {
        "keywords": ["seizure", "convulsion", "fits"],
        "tumor_correlation": {
            "glioma": 0.8,
            "meningioma": 0.6,
            "pituitary_tumor": 0.2,
            "no_tumor": 0.1
        }
    },
    "memory_loss": {
        "keywords": ["memory loss", "forgetfulness", "confusion"],
        "tumor_correlation": {
            "glioma": 0.7,
            "meningioma": 0.5,
            "pituitary_tumor": 0.3,
            "no_tumor": 0.2
        }
    },
    "personality_changes": {
        "keywords": ["mood swings", "personality change"],
        "tumor_correlation": {
            "glioma": 0.7,
            "meningioma": 0.4,
            "pituitary_tumor": 0.3,
            "no_tumor": 0.2
        }
    },
    "balance_issues": {
        "keywords": ["balance problems", "coordination issues"],
        "tumor_correlation": {
            "glioma": 0.5,
            "meningioma": 0.7,
            "pituitary_tumor": 0.2,
            "no_tumor": 0.2
        }
    },
    "hearing_loss": {
        "keywords": ["hearing loss", "tinnitus"],
        "tumor_correlation": {
            "glioma": 0.3,
            "meningioma": 0.7,
            "pituitary_tumor": 0.1,
            "no_tumor": 0.2
        }
    },
    "speech_difficulty": {
        "keywords": ["speech difficulty", "slurred speech"],
        "tumor_correlation": {
            "glioma": 0.7,
            "meningioma": 0.4,
            "pituitary_tumor": 0.1,
            "no_tumor": 0.1
        }
    },
    "weakness": {
        "keywords": ["weakness", "limb weakness", "paralysis"],
        "tumor_correlation": {
            "glioma": 0.7,
            "meningioma": 0.6,
            "pituitary_tumor": 0.2,
            "no_tumor": 0.3
        }
    },
    "nausea_vomiting": {
        "keywords": ["nausea", "vomiting"],
        "tumor_correlation": {
            "glioma": 0.6,
            "meningioma": 0.5,
            "pituitary_tumor": 0.4,
            "no_tumor": 0.3
        }
    },
    "fatigue": {
        "keywords": ["fatigue", "tiredness", "exhaustion"],
        "tumor_correlation": {
            "glioma": 0.5,
            "meningioma": 0.4,
            "pituitary_tumor": 0.7,
            "no_tumor": 0.4
        }
    }
}

# ============================================================================
# CORE PREPROCESSING
# ============================================================================
def preprocess_image(image_path, target_size=TARGET_SIZE):
    """
    Unified preprocessing - ALL models use 256x256
    """
    img = cv2.imread(str(image_path))
    if img is None:
        raise ValueError("Failed to load image")
    
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img, target_size)
    
    original_pil = Image.fromarray(img_resized)
    
    img_normalized = img_resized / 255.0
    img_array = np.expand_dims(img_normalized, axis=0).astype(np.float32)
    
    return img_array, original_pil

def generate_gradcam(model, img_array, class_idx, layer_name=None):
    """Generate Grad-CAM heatmap"""
    if model is None:
        return np.zeros(TARGET_SIZE)
    
    if layer_name is None:
        for layer in reversed(model.layers):
            if hasattr(layer, 'output_shape'):
                output_shape = layer.output_shape
                if isinstance(output_shape, tuple) and len(output_shape) == 4:
                    layer_name = layer.name
                    break
        
        if layer_name is None:
            return np.zeros(TARGET_SIZE)
    
    try:
        grad_model = tf.keras.models.Model(
            [model.inputs], [model.get_layer(layer_name).output, model.output]
        )
        
        with tf.GradientTape() as tape:
            conv_outputs, predictions = grad_model(img_array)
            loss = predictions[:, class_idx]
        
        grads = tape.gradient(loss, conv_outputs)
        if grads is None:
            return np.zeros(TARGET_SIZE)
        
        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        
        conv_outputs = conv_outputs[0]
        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)
        heatmap = tf.maximum(heatmap, 0)
        
        max_val = tf.math.reduce_max(heatmap)
        if max_val > 0:
            heatmap = heatmap / max_val
        
        return heatmap.numpy()
    
    except Exception as e:
        logger.error(f"Grad-CAM generation failed: {e}")
        return np.zeros(TARGET_SIZE)

def generate_integrated_gradients(model, img_array, class_idx, baseline=None, steps=20):
    """Generate Integrated Gradients"""
    if model is None:
        return np.zeros(TARGET_SIZE)
    if baseline is None:
        baseline = np.zeros_like(img_array)
    
    alphas = np.linspace(0, 1, steps)
    integrated_path = [baseline + alpha * (img_array - baseline) for alpha in alphas]
    integrated_path = np.concatenate(integrated_path, axis=0)
    
    num_batches = (steps + 9) // 10
    avg_grads = np.zeros_like(img_array)
    for i in range(num_batches):
        start = i * 10
        end = min((i + 1) * 10, steps)
        batch = integrated_path[start:end]
        
        with tf.GradientTape() as tape:
            inputs = tf.Variable(batch)
            predictions = model(inputs)
            loss = predictions[:, class_idx]
        
        grads = tape.gradient(loss, inputs)
        if grads is not None:
            avg_grads += np.mean(grads.numpy(), axis=0)
    
    avg_grads /= num_batches
    integrated_grads = (img_array - baseline) * avg_grads
    attribution_map = np.sum(np.abs(integrated_grads[0]), axis=-1)
    attribution_map = (attribution_map - attribution_map.min()) / (attribution_map.max() - attribution_map.min() + 1e-8)
    
    return attribution_map

def detect_affected_regions(heatmap, segmentation_mask, threshold=0.5):
    """Detect affected regions"""
    if segmentation_mask is None:
        return []
    
    if segmentation_mask.shape[:2] != TARGET_SIZE:
        segmentation_mask = cv2.resize(
            segmentation_mask.astype(np.float32), 
            TARGET_SIZE, 
            interpolation=cv2.INTER_NEAREST
        ).astype(np.uint8)
    
    heatmap_resized = cv2.resize(heatmap, TARGET_SIZE)
    affected_regions = []
    
    for region_name, coords in BRAIN_REGIONS.items():
        y_slice = slice(max(0, coords["y"][0]), min(TARGET_SIZE[0], coords["y"][1]))
        x_slice = slice(max(0, coords["x"][0]), min(TARGET_SIZE[1], coords["x"][1]))
        
        if y_slice.stop <= y_slice.start or x_slice.stop <= x_slice.start:
            continue
        
        region_heatmap = heatmap_resized[y_slice, x_slice]
        region_mask = segmentation_mask[y_slice, x_slice]
        
        overlap = np.mean(region_heatmap * (region_mask / 255.0))
        
        if overlap > threshold:
            confidence = min(overlap * 100, 100)
            affected_regions.append({
                "region": region_name.replace("_", " ").title(),
                "confidence": round(confidence, 1),
                "coordinates": coords,
                "severity": "High" if overlap > 0.75 else "Moderate" if overlap > 0.6 else "Low"
            })
    
    affected_regions.sort(key=lambda x: x["confidence"], reverse=True)
    return affected_regions

def generate_labeled_heatmap(original_img, heatmap, affected_regions):
    """Labeled heatmap with regions"""
    img_array = np.array(original_img)
    h, w = img_array.shape[:2]
    heatmap_resized = cv2.resize(heatmap, (w, h))
    heatmap_colored = cv2.applyColorMap(np.uint8(255 * heatmap_resized), cv2.COLORMAP_JET)
    
    overlay = cv2.addWeighted(img_array, 0.6, heatmap_colored, 0.4, 0)
    
    scale_x = w / TARGET_SIZE[1]
    scale_y = h / TARGET_SIZE[0]
    
    for region in affected_regions:
        region_key = region["region"].lower().replace(" ", "_")
        if region_key not in BRAIN_REGIONS:
            continue
            
        coords = BRAIN_REGIONS[region_key]
        y1 = int(coords["y"][0] * scale_y)
        y2 = int(coords["y"][1] * scale_y)
        x1 = int(coords["x"][0] * scale_x)
        x2 = int(coords["x"][1] * scale_x)
        color = coords["color"]
        
        cv2.rectangle(overlay, (x1, y1), (x2, y2), color, 2)
        
        label = f"{region['region']}: {region['confidence']}%"
        cv2.putText(overlay, label, (x1, y1 - 5), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.4, color, 1, cv2.LINE_AA)
    
    return overlay

def assess_growth_risk(tumor_type, tumor_metrics, confidence):
    """Assess growth risk"""
    if tumor_type not in TUMOR_CHARACTERISTICS:
        return {"risk_score": 0, "risk_level": "Low", "base_assessment": "Unknown", "risk_factors": []}
    
    characteristics = TUMOR_CHARACTERISTICS[tumor_type]
    base_risk = characteristics["growth_risk"]
    
    risk_score = 0
    risk_factors = []
    
    if tumor_type == "glioma":
        risk_score = 80 + (confidence * 20)
        if tumor_metrics.get("complexity", 0) > 2.5:
            risk_factors.append("Irregular boundaries suggest aggressive growth")
        if tumor_metrics.get("coverage_percent", 0) > 15:
            risk_factors.append("Large tumor size relative to scan area")
    
    elif tumor_type == "meningioma":
        risk_score = 30 + (confidence * 20)
        if tumor_metrics.get("volume", 0) > 10000:
            risk_factors.append("Larger size may cause pressure symptoms")
    
    elif tumor_type == "pituitary_tumor":
        risk_score = 20 + (confidence * 15)
        if tumor_metrics.get("max_diameter", 0) > 50:
            risk_factors.append("Size may affect vision (optic chiasm proximity)")
    
    else:
        risk_score = 0
    
    return {
        "risk_score": min(risk_score, 100),
        "risk_level": "Critical" if risk_score > 80 else "High" if risk_score > 60 else "Moderate" if risk_score > 30 else "Low",
        "base_assessment": base_risk,
        "risk_factors": risk_factors
    }

def generate_clinical_summary(tumor_type, affected_regions, growth_risk, confidence):
    """Clinical summary for doctors"""
    characteristics = TUMOR_CHARACTERISTICS.get(tumor_type, TUMOR_CHARACTERISTICS["no_tumor"])
    
    if tumor_type == "no_tumor":
        return {
            "clinical_impression": "No significant mass lesion identified. Normal brain parenchyma.",
            "recommendation": "Routine follow-up. If symptoms persist, consider additional imaging or clinical correlation.",
            "differential_diagnosis": [],
            "next_steps": ["Clinical correlation", "Symptom monitoring"]
        }
    
    region_text = ", ".join([f"{r['region']} ({r['severity']} involvement)" for r in affected_regions[:3]])
    
    clinical_impression = f"{tumor_type.replace('_', ' ').title()} identified with {confidence*100:.1f}% confidence. "
    clinical_impression += f"Affected regions: {region_text}. "
    clinical_impression += f"Growth risk: {growth_risk['risk_level']}."
    
    recommendations = [
        characteristics["treatment_urgency"],
        "Correlate with clinical symptoms",
        "Consider MRI with contrast for detailed evaluation"
    ]
    
    if tumor_type == "glioma":
        recommendations.extend(["Biopsy for histological grading recommended", "Molecular markers (IDH, MGMT) testing"])
    
    differential = []
    if tumor_type == "glioma":
        differential = ["High-grade glioma", "Glioblastoma", "Anaplastic astrocytoma"]
    elif tumor_type == "meningioma":
        differential = ["Benign meningioma", "Atypical meningioma", "Schwannoma"]
    elif tumor_type == "pituitary_tumor":
        differential = ["Pituitary adenoma", "Craniopharyngioma", "Rathke's cleft cyst"]
    
    return {
        "clinical_impression": clinical_impression,
        "recommendation": " | ".join(recommendations),
        "differential_diagnosis": differential,
        "next_steps": characteristics["prognosis_factors"],
        "urgency_level": characteristics["urgency"]
    }

def generate_patient_explanation(tumor_type, affected_regions, symptoms, confidence):
    """Patient-friendly explanation"""
    characteristics = TUMOR_CHARACTERISTICS.get(tumor_type, TUMOR_CHARACTERISTICS["no_tumor"])
    
    if tumor_type == "no_tumor":
        return {
            "simple_explanation": "Good news! Your brain scan appears normal. No areas of concern were detected.",
            "what_it_means": "The AI analysis did not find any signs of a tumor or abnormal growth.",
            "possible_symptoms": "If you're experiencing symptoms, they may be related to other causes. Please consult your doctor.",
            "next_steps": "Continue regular health check-ups. If symptoms persist, discuss with your healthcare provider.",
            "reassurance": "Remember: Many brain conditions are treatable, especially when detected early. You're taking the right step by getting evaluated."
        }
    
    if affected_regions:
        region = affected_regions[0]['region']
        region_function = {
            "Frontal Lobe": "the front part of your brain, which helps with thinking, planning, and movement",
            "Temporal Lobe": "the side part of your brain, important for memory, speech, and hearing",
            "Parietal Lobe": "the upper part of your brain, which processes touch and spatial awareness",
            "Occipital Lobe": "the back part of your brain, responsible for vision",
            "Cerebellum": "the lower back part of your brain, which controls balance and coordination",
            "Pituitary Region": "a small area at the base of your brain that controls hormones"
        }
        location_text = region_function.get(region, "a specific area of your brain")
    else:
        location_text = "your brain"
    
    tumor_explanations = {
        "glioma": "an area that needs urgent medical attention. This type of growth can affect brain function",
        "meningioma": "a growth in the protective layers around your brain. These are often slow-growing",
        "pituitary_tumor": "a small growth near your pituitary gland, which controls hormones in your body"
    }
    
    simple_explanation = f"The scan shows {tumor_explanations.get(tumor_type, 'an abnormal area')} in {location_text}."
    
    what_it_means = f"The AI detected this with {confidence*100:.0f}% confidence. "
    if characteristics["growth_risk"].startswith("High"):
        what_it_means += "This requires prompt medical evaluation. "
    else:
        what_it_means += "While concerning, this is often manageable with proper care. "
    
    symptom_text = "You might experience: " + ", ".join(characteristics["symptoms"][:4]) if characteristics["symptoms"] else "No specific symptoms associated."
    
    if characteristics["urgency"].startswith("Urgent"):
        next_steps = "Please consult a specialist (neurologist or neurosurgeon) as soon as possible. Early evaluation is important."
    else:
        next_steps = "Schedule an appointment with a specialist within the next 1-2 weeks. They will discuss treatment options with you."
    
    return {
        "simple_explanation": simple_explanation,
        "what_it_means": what_it_means,
        "possible_symptoms": symptom_text,
        "next_steps": next_steps,
        "reassurance": "Remember: Many brain conditions are treatable, especially when detected early. You're taking the right step by getting evaluated."
    }

def calculate_tumor_metrics(mask):
    """Calculate tumor metrics"""
    if mask is None or np.sum(mask) == 0:
        return {
            "area": 0, "perimeter": 0, "max_diameter": 0, "complexity": 0,
            "coverage_percent": 0, "volume": 0
        }
    
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return calculate_tumor_metrics(None)
    
    largest_contour = max(contours, key=cv2.contourArea)
    area = cv2.contourArea(largest_contour)
    perimeter = cv2.arcLength(largest_contour, True)
    
    (x, y), radius = cv2.minEnclosingCircle(largest_contour)
    max_diameter = radius * 2 if radius else 0
    
    complexity = (perimeter ** 2) / (4 * np.pi * area) if area > 0 else 0
    
    total_pixels = mask.shape[0] * mask.shape[1]
    coverage_percent = (area / total_pixels) * 100
    
    volume = area * 5
    
    return {
        "area": float(area),
        "perimeter": float(perimeter),
        "max_diameter": float(max_diameter),
        "complexity": float(complexity),
        "coverage_percent": float(coverage_percent),
        "volume": float(volume)
    }

def overlay_heatmap(original_img, heatmap):
    """Overlay heatmap"""
    img_array = np.array(original_img)
    h, w = img_array.shape[:2]
    heatmap_resized = cv2.resize(heatmap, (w, h))
    heatmap_colored = cv2.applyColorMap(np.uint8(255 * heatmap_resized), cv2.COLORMAP_JET)
    
    overlay = cv2.addWeighted(img_array, 0.6, heatmap_colored, 0.4, 0)
    
    return Image.fromarray(overlay)

def overlay_segmentation(original_img, mask):
    """Overlay segmentation"""
    if mask is None:
        return original_img
    
    img_array = np.array(original_img)
    h, w = img_array.shape[:2]
    if mask.shape[:2] != (h, w):
        mask = cv2.resize(mask.astype(np.float32), (w, h), interpolation=cv2.INTER_NEAREST).astype(np.uint8)
    
    mask_colored = np.zeros_like(img_array)
    mask_colored[mask == 1] = [255, 0, 0]
    
    overlay = cv2.addWeighted(img_array, 0.7, mask_colored, 0.3, 0)
    
    return Image.fromarray(overlay)

def image_to_base64(img):
    """Convert PIL Image to base64"""
    if not isinstance(img, Image.Image):
        img = Image.fromarray(img.astype(np.uint8))
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    img_str = base64.b64encode(buffered.getvalue()).decode()
    return f"data:image/png;base64,{img_str}"

# ============================================================================
# SYMPTOM ANALYSIS
# ============================================================================
def analyze_symptoms(symptoms_data):
    """Analyze patient symptoms"""
    symptom_scores = {k: 0 for k in CLASS_NAMES}
    
    detected_symptoms = []
    
    for symptom_category, symptom_info in symptoms_data.items():
        if symptom_info.get("present", False):
            severity = symptom_info.get("severity", "mild")
            severity_multiplier = {"mild": 0.5, "moderate": 0.75, "severe": 1.0}.get(severity, 0.5)
            
            if symptom_category in SYMPTOM_MAPPING:
                correlations = SYMPTOM_MAPPING[symptom_category]["tumor_correlation"]
                
                for tumor_type, correlation in correlations.items():
                    symptom_scores[tumor_type] += correlation * severity_multiplier
                
                detected_symptoms.append({
                    "symptom": symptom_category.replace("_", " ").title(),
                    "severity": severity,
                    "correlation_strength": max(correlations.values())
                })
    
    if detected_symptoms:
        max_score = max(symptom_scores.values())
        if max_score > 0:
            symptom_scores = {k: (v / max_score) * 100 for k, v in symptom_scores.items()}
    
    return {
        "symptom_scores": symptom_scores,
        "detected_symptoms": detected_symptoms,
        "symptom_count": len(detected_symptoms),
        "high_severity_count": sum(1 for s in detected_symptoms if s["severity"] == "severe")
    }

def fuse_image_and_symptoms(image_prediction, symptom_analysis, confidence):
    """Fuse MRI prediction with symptoms"""
    symptom_scores = symptom_analysis["symptom_scores"]
    detected_symptoms = symptom_analysis["detected_symptoms"]
    
    image_weight = confidence
    symptom_weight = min(symptom_analysis["symptom_count"] * 0.15, 0.5)
    
    total_weight = image_weight + symptom_weight
    if total_weight == 0:
        total_weight = 1
    image_weight = image_weight / total_weight
    symptom_weight = symptom_weight / total_weight
    
    fused_scores = {}
    for tumor_type in CLASS_NAMES:
        image_score = 100 if tumor_type == image_prediction else 0
        symptom_score = symptom_scores.get(tumor_type, 0)
        fused_scores[tumor_type] = (image_weight * image_score) + (symptom_weight * symptom_score)
    
    final_prediction = max(fused_scores, key=fused_scores.get)
    final_confidence = fused_scores[final_prediction] / 100
    
    agreement_level = "strong" if final_prediction == image_prediction else "weak"
    if final_prediction != image_prediction:
        agreement_level = "conflicting"
        confidence_diff = abs(fused_scores[final_prediction] - fused_scores[image_prediction])
        if confidence_diff < 15:
            agreement_level = "uncertain"
    
    fusion_explanation = generate_fusion_explanation(
        image_prediction, final_prediction, detected_symptoms, 
        agreement_level, confidence, final_confidence
    )
    
    risk_factors = []
    if symptom_analysis["high_severity_count"] > 2:
        risk_factors.append("Multiple severe symptoms present")
    
    for symptom in detected_symptoms:
        if symptom["severity"] == "severe" and symptom["correlation_strength"] > 0.7:
            risk_factors.append(f"Severe {symptom['symptom'].lower()} highly correlates with findings")
    
    return {
        "final_prediction": final_prediction,
        "final_confidence": final_confidence,
        "fused_scores": fused_scores,
        "agreement_level": agreement_level,
        "fusion_explanation": fusion_explanation,
        "image_weight": image_weight,
        "symptom_weight": symptom_weight,
        "risk_factors": risk_factors,
        "recommendation": generate_fusion_recommendation(final_prediction, detected_symptoms, agreement_level)
    }

def generate_fusion_explanation(image_pred, final_pred, symptoms, agreement, image_conf, final_conf):
    """Generate human-readable explanation"""
    symptom_list = ", ".join([s["symptom"].lower() for s in symptoms[:3]])
    if len(symptoms) > 3:
        symptom_list += f", and {len(symptoms) - 3} more"
    
    if agreement == "strong":
        return (
            f"Your MRI scan and symptoms ({symptom_list}) strongly agree. "
            f"The AI detected {image_pred.replace('_', ' ')} with {image_conf*100:.1f}% confidence, "
            f"and your symptoms align with this diagnosis (final confidence: {final_conf*100:.1f}%)."
        )
    elif agreement == "uncertain":
        return (
            f"Your MRI suggests {image_pred.replace('_', ' ')}, but symptoms ({symptom_list}) "
            f"show mixed indicators. Further clinical evaluation recommended."
        )
    elif agreement == "conflicting":
        return (
            f"Discrepancy between MRI ({image_pred.replace('_', ' ')}) and symptoms. "
            f"Your symptoms ({symptom_list}) suggest {final_pred.replace('_', ' ')}. "
            f"Immediate neurologist consultation recommended."
        )
    else:
        return f"MRI and symptoms both indicate {final_pred.replace('_', ' ')}."

def generate_fusion_recommendation(tumor_type, symptoms, agreement):
    """Generate personalized recommendations"""
    recommendations = []
    
    if agreement == "conflicting":
        recommendations.append("⚠️ URGENT: Neurologist consultation within 48 hours")
        recommendations.append("Additional MRI with contrast recommended")
    elif agreement == "uncertain":
        recommendations.append("Neurologist consultation within 1 week")
        recommendations.append("Monitor symptoms closely")
    else:
        if tumor_type == "glioma":
            recommendations.append("Immediate neurosurgical consultation")
            recommendations.append("Biopsy for grading recommended")
        elif tumor_type == "meningioma":
            recommendations.append("Neurosurgery consultation")
            recommendations.append("Regular MRI monitoring")
        elif tumor_type == "pituitary_tumor":
            recommendations.append("Endocrinology consultation within 2 weeks")
            recommendations.append("Hormone level testing")
        else:
            recommendations.append("Regular monitoring")
    
    return recommendations

# ============================================================================
# MAIN PREDICTION FUNCTIONS
# ============================================================================
def predict_ensemble_with_clinical_insights(image_path):
    """Main prediction function"""
    if efficientnet_model is None or resnet_model is None:
        raise ValueError("Classification models not loaded")
    
    # Preprocess
    img_array, original_img = preprocess_image(image_path)
    
    # Ensemble predictions
    pred_efficient = efficientnet_model.predict(img_array, verbose=0)
    pred_resnet = resnet_model.predict(img_array, verbose=0)
    ensemble_pred = (pred_efficient + pred_resnet) / 2
    predicted_idx = np.argmax(ensemble_pred[0])
    predicted_class = CLASS_NAMES[predicted_idx]
    confidence = ensemble_pred[0][predicted_idx]
    
    probabilities = {CLASS_NAMES[i]: float(ensemble_pred[0][i]) for i in range(len(CLASS_NAMES))}
    
    # Grad-CAM
    gradcam_heatmap = generate_gradcam(efficientnet_model, img_array, predicted_idx)
    
    # Integrated Gradients
    integrated_gradients = generate_integrated_gradients(efficientnet_model, img_array, predicted_idx)
    
    # Segmentation
    segmentation_mask = None
    if segmentation_model is not None:
        segmentation_pred = segmentation_model.predict(img_array, verbose=0)
        if len(segmentation_pred.shape) == 4:
            seg_mask = segmentation_pred[0, :, :, 0]
        else:
            seg_mask = segmentation_pred[0]
        segmentation_mask = (seg_mask > 0.5).astype(np.uint8)
    
    # Tumor metrics
    tumor_metrics = calculate_tumor_metrics(segmentation_mask)
    
    # Affected regions
    affected_regions = detect_affected_regions(gradcam_heatmap, segmentation_mask)
    
    # Growth risk
    growth_risk = assess_growth_risk(predicted_class, tumor_metrics, confidence)
    
    # Summaries
    clinical_summary = generate_clinical_summary(predicted_class, affected_regions, growth_risk, confidence)
    patient_explanation = generate_patient_explanation(
        predicted_class, affected_regions, TUMOR_CHARACTERISTICS[predicted_class]["symptoms"], confidence
    )
    
    # Visualizations
    heatmap_img = overlay_heatmap(original_img, gradcam_heatmap)
    heatmap_base64 = image_to_base64(heatmap_img)
    
    labeled_heatmap_img = generate_labeled_heatmap(original_img, gradcam_heatmap, affected_regions)
    labeled_heatmap_base64 = image_to_base64(Image.fromarray(labeled_heatmap_img))
    
    ig_img = overlay_heatmap(original_img, integrated_gradients)
    ig_base64 = image_to_base64(ig_img)
    
    segmentation_img = overlay_segmentation(original_img, segmentation_mask) if segmentation_mask is not None else original_img
    segmentation_base64 = image_to_base64(segmentation_img)
    
    return {
        "predicted_class": predicted_class,
        "confidence": float(confidence),
        "probabilities": probabilities,
        "heatmap": heatmap_base64,
        "labeled_heatmap": labeled_heatmap_base64,
        "integrated_gradients": ig_base64,
        "segmentation": segmentation_base64,
        "tumor_metrics": tumor_metrics,
        "affected_regions": affected_regions,
        "growth_risk": growth_risk,
        "clinical_summary": clinical_summary,
        "patient_explanation": patient_explanation,
        "tumor_characteristics": TUMOR_CHARACTERISTICS[predicted_class]
    }

def predict_ensemble_with_symptom_fusion(image_path, symptoms_data=None):
    """
    Enhanced prediction with symptom fusion
    """
    # Get base prediction
    base_result = predict_ensemble_with_clinical_insights(image_path)
    
    # If no symptoms, return base result
    if not symptoms_data or not symptoms_data.get("symptoms"):
        return {
            **base_result,
            "symptom_fusion": {
                "enabled": False,
                "message": "No symptoms provided. Analysis based on MRI only."
            }
        }
    
    # Analyze symptoms
    symptom_analysis = analyze_symptoms(symptoms_data.get("symptoms", {}))
    
    # Fuse image + symptoms
    fusion_result = fuse_image_and_symptoms(
        base_result["predicted_class"],
        symptom_analysis,
        base_result["confidence"]
    )
    
    # Enhanced clinical summary
    enhanced_summary = {
        **base_result.get("clinical_summary", {}),
        "fusion_analysis": fusion_result["fusion_explanation"],
        "fusion_recommendations": fusion_result["recommendation"],
        "agreement_level": fusion_result["agreement_level"]
    }
    
    # Enhanced patient explanation
    enhanced_patient_explanation = {
        **base_result.get("patient_explanation", {}),
        "symptom_correlation": (
            f"Your symptoms ({', '.join([s['symptom'] for s in symptom_analysis['detected_symptoms']][:3])}) "
            f"{'strongly support' if fusion_result['agreement_level'] == 'strong' else 'provide additional context for'} "
            f"the MRI findings."
        ),
        "fusion_confidence": f"{fusion_result['final_confidence']*100:.1f}%"
    }
    
    return {
        **base_result,
        "symptom_fusion": {
            "enabled": True,
            "final_prediction": fusion_result["final_prediction"],
            "final_confidence": fusion_result["final_confidence"],
            "fused_scores": fusion_result["fused_scores"],
            "agreement_level": fusion_result["agreement_level"],
            "fusion_explanation": fusion_result["fusion_explanation"],
            "detected_symptoms": symptom_analysis["detected_symptoms"],
            "symptom_count": symptom_analysis["symptom_count"],
            "risk_factors": fusion_result["risk_factors"],
            "recommendations": fusion_result["recommendation"],
            "weights": {
                "image_weight": f"{fusion_result['image_weight']*100:.1f}%",
                "symptom_weight": f"{fusion_result['symptom_weight']*100:.1f}%"
            }
        },
        "clinical_summary": enhanced_summary,
        "patient_explanation": enhanced_patient_explanation
    }