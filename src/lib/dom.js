
// Converts special characters into safe HTML characters.
export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => {
        const replacements = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };

        return replacements[char];
    });
}

// Shorter names for escaping HTML content and attributes.
export const e = escapeHtml;
export const attr = escapeHtml;

// Downloads text as a file to the user's device.
export function safeDownload(name, text, kind = 'text/plain') {
    const blob = new Blob([text], {
        type: `${kind};charset=utf-8`
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = name;

    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}
