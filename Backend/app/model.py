import torch
import os
from diffusers import DiffusionPipeline, DPMSolverMultistepScheduler

# Force SAFE attention (no flash / cutlass)
torch.backends.cuda.enable_flash_sdp(False)
torch.backends.cuda.enable_mem_efficient_sdp(False)
torch.backends.cuda.enable_math_sdp(True)

device = "cuda" if torch.cuda.is_available() else "cpu"
dtype = torch.float16 if torch.cuda.is_available() else torch.float32

pipe = DiffusionPipeline.from_pretrained(
    "stabilityai/stable-diffusion-xl-base-1.0",
    torch_dtype=dtype,
    variant="fp16" if torch.cuda.is_available() else None,
    use_safetensors=True,
)

# Load the fine-tuned LoRA weights
lora_path = os.path.join(os.path.dirname(__file__), "..", "lora", "product_lora_v1.safetensors")
if os.path.exists(lora_path):
    print(f"Loading fine-tuned LoRA from: {lora_path}")
    pipe.load_lora_weights(lora_path)
else:
    print(f"Warning: LoRA file not found at {lora_path}")

# SAFEST mode for Windows + 8 GB
if device == "cuda":
    pipe.enable_sequential_cpu_offload()
else:
    print("CUDA not available, running on CPU (this will be slow)")
    pipe.to("cpu")

pipe.scheduler = DPMSolverMultistepScheduler.from_config(
    pipe.scheduler.config
)

pipe.set_progress_bar_config(disable=True)
