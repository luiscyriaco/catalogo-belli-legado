from pathlib import Path
from PIL import Image

PASTA_IMG = Path("img")
QUALIDADE_WEBP = 92  # Alta fidelidade visual para fotos de produtos e rótulos
EXTENSOES_ORIGINAIS = {".jpg", ".jpeg", ".png"}

if not PASTA_IMG.exists():
    print("Pasta 'img' não encontrada.")
    raise SystemExit(1)

substituidos = 0
mantidos = 0
total_antes = 0
total_depois = 0

for origem in sorted(PASTA_IMG.iterdir()):
    if not origem.is_file() or origem.suffix.lower() not in EXTENSOES_ORIGINAIS:
        continue

    destino = origem.with_suffix(".webp")
    tamanho_origem = origem.stat().st_size

    with Image.open(origem) as img:
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            img_convertida = img.convert("RGBA")
        else:
            img_convertida = img.convert("RGB")

        # Salva em arquivo temporário para comparar o tamanho real antes de sobrescrever
        temp_webp = destino.with_suffix(".tmp.webp")
        img_convertida.save(
            temp_webp,
            format="WEBP",
            quality=QUALIDADE_WEBP,
            method=6,
            lossless=False,
        )

    tamanho_webp = temp_webp.stat().st_size

    # Só substitui se o WebP ficar menor que o original
    if tamanho_webp < tamanho_origem:
        if destino.exists():
            destino.unlink()
        temp_webp.replace(destino)
        origem.unlink()  # Remove o original pesado após gerar o .webp menor
        total_antes += tamanho_origem
        total_depois += tamanho_webp
        substituidos += 1
        economia = (1 - (tamanho_webp / tamanho_origem)) * 100
        print(
            f"[OK] {origem.name} -> {destino.name} | "
            f"{tamanho_origem / 1024:.1f} KB -> {tamanho_webp / 1024:.1f} KB (-{economia:.1f}%)"
        )
    else:
        # Se o WebP ficou maior ou igual ao original, descarta o .webp e mantém o original
        temp_webp.unlink(missing_ok=True)
        total_antes += tamanho_origem
        total_depois += tamanho_origem
        mantidos += 1
        print(
            f"[MANTIDO] {origem.name} ({tamanho_origem / 1024:.1f} KB) — "
            f"WebP quality={QUALIDADE_WEBP} teria {tamanho_webp / 1024:.1f} KB"
        )

print("-" * 80)
print(f"Substituídos por WebP: {substituidos} | Originais mantidos: {mantidos}")
if total_antes > 0:
    economia_geral = (1 - (total_depois / total_antes)) * 100
    print(
        f"Total: {total_antes / 1024:.1f} KB -> {total_depois / 1024:.1f} KB "
        f"({economia_geral:.1f}% de redução)"
    )