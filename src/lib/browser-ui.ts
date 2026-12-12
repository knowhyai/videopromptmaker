let toastTimeout: number;
export function announce(message: string) {
  const status = document.querySelector<HTMLElement>('.toast');
  if (!status) return;
  window.clearTimeout(toastTimeout);
  status.textContent = message;
  status.classList.add('toast-visible');
  toastTimeout = window.setTimeout(() => { status.classList.remove('toast-visible'); status.textContent = ''; }, 2900);
}

export async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    announce(message);
  } catch {
    const previousFocus = document.activeElement;
    const input = document.createElement('textarea');
    input.className = 'copy-buffer';
    input.value = text;
    input.setAttribute('readonly', '');
    document.body.append(input);
    input.select();
    const copied = document.execCommand('copy');
    input.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
    announce(copied ? message : document.documentElement.lang.startsWith('zh') ? '剪贴板不可用，请手动选择并复制。' : 'Clipboard unavailable. Select and copy the text manually.');
  }
}

export function downloadText(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce(document.documentElement.lang.startsWith('zh') ? `已下载 ${filename}。` : `Downloaded ${filename}.`);
}
