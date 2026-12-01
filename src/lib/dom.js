export function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])); }
export const e = escapeHtml;
export const attr = escapeHtml;
export function safeDownload(name,text,kind='text/plain') {
  const blob = new Blob([text],{type:`${kind};charset=utf-8`});
  const url = URL.createObjectURL(blob); const link = document.createElement('a');
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
