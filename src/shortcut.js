export function searchShortcut(device = globalThis.navigator) {
  const platform = device?.userAgentData?.platform || device?.platform || device?.userAgent || ''
  return /Mac|iPhone|iPad|iPod|iOS/i.test(platform) ? '⌘ + K' : 'Ctrl + K'
}
