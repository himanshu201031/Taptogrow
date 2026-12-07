export const APP_THEME_STORAGE_KEY = 'folioqr:theme';
export const APP_THEME_ATTRIBUTE = 'data-app-theme';

// Runs in <head> before the first paint so a light-theme dashboard does not flash dark on load.
// Only the dashboard and admin console are themed; public pages never get the attribute.
export const APP_THEME_BOOT_SCRIPT = `try{var p=location.pathname;if((p.indexOf('/dashboard')===0||p.indexOf('/admin')===0)&&localStorage.getItem('${APP_THEME_STORAGE_KEY}')==='light')document.documentElement.setAttribute('${APP_THEME_ATTRIBUTE}','light')}catch(e){}`;
