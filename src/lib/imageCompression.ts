/**
 * Utilitário de compressão client-side para imagens (WebP).
 * Reduz fotos pesadas de smartphone (5MB - 10MB) para ~150KB - 250KB,
 * acelerando o carregamento mobile e economizando armazenamento no servidor.
 */
export async function compressImageToWebP(
  file: File,
  maxDimension = 1200,
  quality = 0.82
): Promise<{ dataUrl: string; blob: Blob; sizeKB: number }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("A imagem excede o limite máximo de 15MB.");
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler a imagem selecionada."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagem não suportado."));
      img.onload = () => {
        let { width, height } = img;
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
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Não foi possível processar a imagem no navegador."));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/webp", quality);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Falha ao comprimir imagem."));
              return;
            }
            resolve({
              dataUrl,
              blob,
              sizeKB: Math.max(1, Math.round(blob.size / 1024)),
            });
          },
          "image/webp",
          quality
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
