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

const phrases = new Map([
  'Open translations|Çevirileri aç|Übersetzungen öffnen|Ouvrir les traductions|Abrir traducciones|Apri traduzioni',
  'Project folder|Proje klasörü|Projektordner|Dossier du projet|Carpeta del proyecto|Cartella del progetto',
  'Choose folder|Klasör seç|Ordner wählen|Choisir le dossier|Elegir carpeta|Scegli cartella',
  'Recent folders|Son klasörler|Letzte Ordner|Dossiers récents|Carpetas recientes|Cartelle recenti',
  'Scan folder|Klasörü tara|Ordner scannen|Analyser le dossier|Analizar carpeta|Analizza cartella',
  'Check for updates|Güncellemeleri denetle|Updates suchen|Rechercher des mises à jour|Buscar actualizaciones|Cerca aggiornamenti',
  'Open project|Proje aç|Projekt öffnen|Ouvrir un projet|Abrir proyecto|Apri progetto',
  'Source|Kaynak|Quelle|Source|Origen|Origine',
  'Target|Hedef|Ziel|Cible|Destino|Destinazione',
  'Review drafts|Taslakları incele|Entwürfe prüfen|Vérifier les brouillons|Revisar borradores|Rivedi bozze',
  'Save workspace locally|Çalışma alanını kaydet|Lokal speichern|Enregistrer localement|Guardar localmente|Salva localmente',
  'Load workspace|Çalışma alanını yükle|Arbeitsbereich laden|Charger le projet|Cargar proyecto|Carica progetto',
  'Search keys and translations|Anahtar ve çeviri ara|Schlüssel und Übersetzungen suchen|Rechercher des clés et traductions|Buscar claves y traducciones|Cerca chiavi e traduzioni',
  'All groups|Tüm gruplar|Alle Gruppen|Tous les groupes|Todos los grupos|Tutti i gruppi',
  'All statuses|Tüm durumlar|Alle Status|Tous les états|Todos los estados|Tutti gli stati',
  'Key|Anahtar|Schlüssel|Clé|Clave|Chiave',
  'Review|İnceleme|Prüfung|Révision|Revisión|Revisione',
  'Edit|Düzenle|Bearbeiten|Modifier|Editar|Modifica',
  'Save draft|Taslağı kaydet|Entwurf speichern|Enregistrer le brouillon|Guardar borrador|Salva bozza',
  'Cancel|İptal|Abbrechen|Annuler|Cancelar|Annulla',
  'Remove|Kaldır|Entfernen|Retirer|Quitar|Rimuovi',
  'Ignore|Yoksay|Ignorieren|Ignorer|Ignorar|Ignora',
  'Mark reviewed|İncelendi işaretle|Als geprüft markieren|Marquer comme vérifié|Marcar como revisado|Segna come rivisto',
  'Rename target key|Hedef anahtarı yeniden adlandır|Zielschlüssel umbenennen|Renommer la clé cible|Renombrar clave de destino|Rinomina chiave di destinazione',
  'Delete target key|Hedef anahtarı sil|Zielschlüssel löschen|Supprimer la clé cible|Borrar clave de destino|Elimina chiave di destinazione',
  'Undo|Geri al|Rückgängig|Annuler|Deshacer|Annulla',
  'Redo|Yinele|Wiederholen|Rétablir|Rehacer|Ripeti',
  'Export changes|Değişiklikleri dışa aktar|Änderungen exportieren|Exporter les modifications|Exportar cambios|Esporta modifiche',
  'Preview changes|Değişiklikleri önizle|Änderungsvorschau|Aperçu des modifications|Vista previa de cambios|Anteprima modifiche',
  'Download reviewed copy|İncelenen kopyayı indir|Geprüfte Kopie laden|Télécharger la copie vérifiée|Descargar copia revisada|Scarica copia rivista',
  'Import CSV / TSV|CSV / TSV içe aktar|CSV / TSV importieren|Importer CSV / TSV|Importar CSV / TSV|Importa CSV / TSV',
  'Export settings|Ayarları dışa aktar|Einstellungen exportieren|Exporter les paramètres|Exportar ajustes|Esporta impostazioni',
  'JSON report|JSON raporu|JSON-Bericht|Rapport JSON|Informe JSON|Rapporto JSON',
  'Matrix CSV|CSV matrisi|CSV-Matrix|Matrice CSV|Matriz CSV|Matrice CSV',
  'Filter references|Referansları filtrele|Verweise filtern|Filtrer les références|Filtrar referencias|Filtra riferimenti',
  'Unused candidates|Kullanılmayan adaylar|Möglicherweise ungenutzt|Utilisation à vérifier|Posibles claves sin uso|Possibili chiavi inutilizzate',
  'Show more|Daha fazla göster|Mehr anzeigen|Afficher plus|Mostrar más|Mostra altro',
  'Term|Terim|Begriff|Terme|Término|Termine',
  'Preferred translation|Tercih edilen çeviri|Bevorzugte Übersetzung|Traduction préférée|Traducción preferida|Traduzione preferita',
  'Add to session|Oturuma ekle|Zur Sitzung hinzufügen|Ajouter à la session|Añadir a la sesión|Aggiungi alla sessione',
  'Export terms|Terimleri dışa aktar|Begriffe exportieren|Exporter les termes|Exportar términos|Esporta termini',
  'Read repository status|Depo durumunu oku|Repository-Status lesen|Lire l’état du dépôt|Leer estado del repositorio|Leggi stato del repository',
  'Review diff and commits|Farkları ve kayıtları incele|Diff und Commits prüfen|Voir les différences et commits|Revisar diferencias y commits|Rivedi differenze e commit',
  'Quality rules|Kalite kuralları|Qualitätsregeln|Règles de qualité|Reglas de calidad|Regole di qualità',
  'Appearance|Görünüm|Darstellung|Apparence|Apariencia|Aspetto',
  'Recheck|Yeniden denetle|Erneut prüfen|Revérifier|Volver a comprobar|Ricontrolla',
  'Disk history|Disk geçmişi|Dateiverlauf|Historique des fichiers|Historial de archivos|Cronologia file',
  'Restore backup|Yedeği geri yükle|Sicherung wiederherstellen|Restaurer la sauvegarde|Restaurar copia|Ripristina backup',
  'Key history|Anahtar geçmişi|Schlüsselverlauf|Historique de la clé|Historial de clave|Cronologia chiave',
  'Refresh snapshot|Görüntüyü yenile|Stand aktualisieren|Actualiser|Actualizar|Aggiorna',
  'Accept as draft|Taslak olarak kabul et|Als Entwurf übernehmen|Accepter comme brouillon|Aceptar como borrador|Accetta come bozza',
  'Reject|Reddet|Ablehnen|Refuser|Rechazar|Rifiuta',
  'Stop batch|Toplu işi durdur|Stapel stoppen|Arrêter le lot|Detener lote|Ferma lotto',
  'Request batch|Toplu öneri iste|Stapel anfordern|Demander le lot|Solicitar lote|Richiedi lotto',
  'Remove key|Anahtarı kaldır|Schlüssel entfernen|Retirer la clé|Quitar clave|Rimuovi chiave',
  'Save to OS vault|Sistem kasasına kaydet|Im System speichern|Enregistrer dans le coffre|Guardar en el sistema|Salva nel sistema',
  'Choose one source string|Kaynak metin seç|Quelltext auswählen|Choisir le texte source|Elegir texto de origen|Scegli testo di origine',
].map(line=>{const parts=line.split('|');return [parts[0],parts] as const}))

export function tr(key:string){
  const code=localStorage.getItem('navigation')??'en'
  return phrases.get(key)?.[Object.keys(languages).indexOf(code)]??label(code,key)
}
