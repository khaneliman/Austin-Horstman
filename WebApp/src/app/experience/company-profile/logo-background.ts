export function getLogoBackgroundStyle(logoBackground: 'white' | 'black' | 'dark' | undefined): string {
  switch (logoBackground) {
    case 'white':
      return '#ffffff';
    case 'black':
      return '#000000';
    case 'dark':
      return '#11111b';
    default:
      return '#ffffff';
  }
}
