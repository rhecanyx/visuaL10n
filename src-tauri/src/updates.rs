use tauri_plugin_updater::UpdaterExt;

#[tauri::command]
pub async fn update(app: tauri::AppHandle, approved: Option<String>) -> Result<String, String> {
    let url = option_env!("VISUAL10N_UPDATE_URL").ok_or("No release channel configured")?;
    let public =
        option_env!("VISUAL10N_UPDATE_PUBLIC_KEY").ok_or("No public signing key configured")?;
    if !url.starts_with("https://") || public.is_empty() {
        return Err("Invalid update configuration".into());
    }
    let updater = app
        .updater_builder()
        .pubkey(public)
        .endpoints(vec![url.parse().map_err(|_| "Invalid release URL")?])
        .map_err(|e| e.to_string())?
        .build()
        .map_err(|e| e.to_string())?;
    let Some(release) = updater.check().await.map_err(|e| e.to_string())? else {
        return Ok(String::new());
    };
    if let Some(version) = approved {
        if version != release.version {
            return Err("Release changed. Check again.".into());
        }
        release
            .download_and_install(|_, _| {}, || {})
            .await
            .map_err(|e| e.to_string())?;
    }
    Ok(release.version)
}
