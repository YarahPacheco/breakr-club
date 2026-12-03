/**
 * Utilitário de compressão client-side para imagens (WebP com fallback JPEG/Original).
 * Reduz fotos pesadas de smartphone (5MB - 12MB) para ~150KB - 280KB,
 * detectando fotos HDR/alta resolução para nunca gerar quadro preto no Canvas.
 */
export interface CompressedImageResult {
  dataUrl: string;
  blob: Blob;
  mimeType: string;
  ext: string;
  sizeKB: number;
}

function canvasHasVisibleContent(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): boolean {
  try {
    const steps = 6;
    for (let y = 1; y < steps; y++) {
      for (let x = 1; x < steps; x++) {
        const px = ctx.getImageData(
          Math.floor((width * x) / steps),
          Math.floor((height * y) / steps),
          1,
          1
        ).data;
        if (px[3] > 10 && (px[0] > 6 || px[1] > 6 || px[2] > 6)) {
          return true;
        }
      }
    }
    return false;
  } catch {
    return true;
  }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Falha ao ler imagem processada."));
    r.onload = () => resolve(r.result as string);
    r.readAsDataURL(blob);
  });
}

export async function compressImageToWebP(
  file: File,
  maxDimension = 1200,
  quality = 0.84
): Promise<CompressedImageResult> {
  if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name)) {
    throw new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("A imagem excede o limite máximo de 15MB.");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = new Image();
    img.decoding = "async";

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Formato não suportado pelo navegador."));
      img.src = objectUrl;
    });

    if (typeof img.decode === "function") {
      try {
        await img.decode();
      } catch {
        // Prossegue caso decode já tenha completado no onload
      }
    }

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (!width || !height) {
      const fallbackUrl = await blobToDataUrl(file);
      const origExt = (file.name.split(".").pop() || "jpg").toLowerCase();
      return {
        dataUrl: fallbackUrl,
        blob: file,
        mimeType: file.type || "image/jpeg",
        ext: origExt,
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
      };
    }

    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      const fallbackUrl = await blobToDataUrl(file);
      return {
        dataUrl: fallbackUrl,
        blob: file,
        mimeType: file.type || "image/jpeg",
        ext: "jpg",
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
      };
    }

    // Fundo neutro escuro para PNGs transparentes não sumirem no preto puro
    ctx.fillStyle = "#16161B";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    // Se foto HDR/câmera ficou toda preta no Canvas do celular, envia o arquivo original intacto!
    if (!canvasHasVisibleContent(ctx, width, height) && file.size > 4096) {
      const origDataUrl = await blobToDataUrl(file);
      const origExt = (file.name.split(".").pop() || "jpg").toLowerCase();
      return {
        dataUrl: origDataUrl,
        blob: file,
        mimeType: file.type || "image/jpeg",
        ext: origExt,
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
      };
    }

    // Tenta comprimir para WebP; se o navegador não suportar WebP no toBlob, usa JPEG
    let outBlob: Blob | null = await new Promise((res) =>
      canvas.toBlob((b) => res(b), "image/webp", quality)
    );
    let mimeType = "image/webp";
    let ext = "webp";

    if (!outBlob || outBlob.size < 200 || outBlob.type !== "image/webp") {
      outBlob = await new Promise((res) =>
        canvas.toBlob((b) => res(b), "image/jpeg", quality)
      );
      mimeType = "image/jpeg";
      ext = "jpg";
    }

    if (!outBlob || outBlob.size < 200) {
      const origDataUrl = await blobToDataUrl(file);
      return {
        dataUrl: origDataUrl,
        blob: file,
        mimeType: file.type || "image/jpeg",
        ext: "jpg",
        sizeKB: Math.max(1, Math.round(file.size / 1024)),
      };
    }

    const dataUrl = await blobToDataUrl(outBlob);
    return {
      dataUrl,
      blob: outBlob,
      mimeType,
      ext,
      sizeKB: Math.max(1, Math.round(outBlob.size / 1024)),
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
