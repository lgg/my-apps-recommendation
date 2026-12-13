"""Build the static, first-party QR codes and raster source icon."""
from pathlib import Path
import sys
import cairosvg
import qrcode
from qrcode.image.svg import SvgPathImage

root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "_site"
assets = target / "assets"
assets.mkdir(parents=True, exist_ok=True)
base = "https://lgg.github.io/my-apps-recommendation/sources/"
for name in ("altstore", "obtainium", "updainium"):
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4, box_size=10, image_factory=SvgPathImage)
    qr.add_data(base + name + ".json")
    qr.make(fit=True)
    qr.make_image().save(assets / ("qr-" + name + ".svg"))
cairosvg.svg2png(url=str(root / "assets/icon.svg"), write_to=str(assets / "icon.png"), output_width=512, output_height=512)
