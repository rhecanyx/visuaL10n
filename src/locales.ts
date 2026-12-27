export const languages = {
  en: 'Projects|Overview|Translations|Issues|Source Scan|AI Translate|Memory|Glossary|Compare|History|Git|Reports|Settings',
  tr: 'Projeler|Genel bakış|Çeviriler|Sorunlar|Kaynak taraması|Yapay zekâ|Bellek|Sözlük|Karşılaştır|Geçmiş|Git|Raporlar|Ayarlar',
  de: 'Projekte|Übersicht|Übersetzungen|Probleme|Quellcode|KI-Übersetzung|Speicher|Glossar|Vergleichen|Verlauf|Git|Berichte|Einstellungen',
  fr: 'Projets|Aperçu|Traductions|Problèmes|Analyse du code|Traduction IA|Mémoire|Glossaire|Comparer|Historique|Git|Rapports|Paramètres',
  es: 'Proyectos|Resumen|Traducciones|Problemas|Código fuente|Traducción IA|Memoria|Glosario|Comparar|Historial|Git|Informes|Ajustes',
  it: 'Progetti|Panoramica|Traduzioni|Problemi|Codice sorgente|Traduzione IA|Memoria|Glossario|Confronta|Cronologia|Git|Rapporti|Impostazioni'
}
export function label(language:string,key:string) {
  const labels=languages[language as keyof typeof languages] ?? languages.en
  return labels.split('|')[languages.en.split('|').indexOf(key)] ?? key
}
