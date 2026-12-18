/** Keep the citation ready for a manual copy when clipboard access is denied. */
export async function copyCitation(element: HTMLElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(element.textContent ?? '');
    return true;
  } catch {
    if (element.isConnected) window.getSelection()?.selectAllChildren(element);
    return false;
  }
}
