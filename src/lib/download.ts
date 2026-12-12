export async function downloadPng(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const file = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!file) throw new Error('PNG unavailable');
  downloadFile(file, filename);
}

export function downloadFile(file: Blob, filename: string) {
  const anchor = document.createElement('a');
  anchor.download = filename;
  const url = URL.createObjectURL(file);
  anchor.href = url;
  try {
    anchor.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}
