import io
import base64
import torch


# Detect device once at module level
device = "cuda" if torch.cuda.is_available() else "cpu"


def generate_image(pipe, prompt: str) -> str:
    """
    SDXL generation tuned for 8GB VRAM with improved prompt accuracy.
    """

    # ---- MAIN SUBJECT (WHAT IT IS) ----
    subject_prompt = prompt.strip()

    # ---- STYLE / RENDERING (HOW IT LOOKS) ----
    style_prompt = (
        "ultra realistic, professional photography, high detail, "
        "sharp focus, natural lighting, realistic textures"
    )

    negative_prompt = (
        "low quality, blurry, distorted, abstract, surreal, cartoon, "
        "anime, illustration, painting, sketch, fantasy, unreal, "
        "deformed, weird shapes, extra limbs, artifacts, noise, text, logo"
    )

    with torch.inference_mode():
        image = pipe(
            prompt=subject_prompt,       # content encoder
            prompt_2=style_prompt,       # style encoder
            negative_prompt=negative_prompt,

            # ---- ACCURACY-TUNED SETTINGS ----
            width=512,
            height=512,
            num_inference_steps=22,      # slightly higher = better convergence
            guidance_scale=7.5,          # stronger prompt adherence

            # Optional but useful for consistency
            generator=torch.Generator(device=device).manual_seed(42),
        ).images[0]

    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)

    return base64.b64encode(buffer.read()).decode("utf-8")
