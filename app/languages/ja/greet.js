/** The greeting of the moment: Japanese, romaji, Italian. */
export function greet() {
  const d = new Date(),
    m = d.getMonth() + 1,
    g = d.getDate(),
    h = d.getHours();
  return m === 12 && g > 28
    ? ['よい おとしを', 'yoi otoshi o', 'Buona fine d’anno']
    : m === 1 && g < 8
      ? ['あけまして おめでとう', 'akemashite omedetou', 'Buon anno']
      : h < 11
        ? ['おはよう', 'ohayou', 'Buongiorno']
        : h < 18
          ? ['こんにちは', 'konnichiwa', 'Buon pomeriggio']
          : ['こんばんは', 'konbanwa', 'Buonasera'];
}
