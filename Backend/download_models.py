import os
import gdown

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)

MODEL_FILES = {
    "efficientnet_extended.h5": "1k_wEkq5sV4IA27-x8ZHzaxIkVCXLepJJ",
    "resnet_finetuned.h5": "1t8CjeMN5cqF82XSzh5KQpKTe2jo3xX1R",
    "brain_tumor_segmentation_model.h5": "1qi_EwhviH6Bm9-XPbdPC7WVv1OrbcbE1",
}

def download_models():
    for filename, file_id in MODEL_FILES.items():
        filepath = os.path.join(MODELS_DIR, filename)
        if os.path.exists(filepath):
            print(f"[download_models] {filename} already exists, skipping.")
            continue
        print(f"[download_models] Downloading {filename}...")
        url = f"https://drive.google.com/uc?id={file_id}"
        gdown.download(url, filepath, quiet=False)
        print(f"[download_models] Done: {filename}")

if __name__ == "__main__":
    download_models()