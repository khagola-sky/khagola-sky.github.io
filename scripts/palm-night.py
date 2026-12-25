"""Makes src/assets/palm-night.webp, the fibres of a dark palm leaf. It repeats without a seam. Needs numpy and Pillow."""
import numpy as np
from PIL import Image

HEIGHT, WIDTH = 320, 512
random = np.random.default_rng(7)
along = np.fft.fftfreq(WIDTH)[None, :] * WIDTH
across = np.fft.fftfreq(HEIGHT)[:, None] * HEIGHT


def noise(waves_along: float, waves_across: float) -> np.ndarray:
    """Smooth noise made of whole waves, so that its edges meet."""
    strength = np.exp(-(np.abs(along) / waves_along) ** 1.2 - (across / waves_across) ** 2)
    values = np.fft.ifft2(np.fft.fft2(random.normal(size=(HEIGHT, WIDTH))) * strength).real
    return (values - values.mean()) / values.std()


fibres, veins, stains, specks = noise(2.2, 120), noise(1, 34), noise(3, 4), noise(40, 150)
light = 0.5 * fibres + 0.8 * np.maximum(0, veins - 1.1) + 0.25 * stains + 0.12 * specks
brown = np.array([30, 18, 12]) + light[..., None] * np.array([6.2, 3.9, 2.5])
Image.fromarray(np.clip(brown, 0, 255).astype("uint8")).save("src/assets/palm-night.webp", quality=80, method=6)
