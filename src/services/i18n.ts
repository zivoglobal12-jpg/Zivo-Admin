import { WORLD_LANGUAGES, Language, getLanguageByCode } from '../data/languages';

const LANG_KEY = 'sell_admin_lang';

export const getCurrentLanguage = (): Language => {
  const code = localStorage.getItem(LANG_KEY) || 'en';
  return getLanguageByCode(code);
};

export const setLanguage = (langCode: string): Language => {
  const targetLang = getLanguageByCode(langCode);
  localStorage.setItem(LANG_KEY, targetLang.code);

  // Set Google Translate Cookie for seamless translate widget sync
  const domain = window.location.hostname;
  const cookieValue = `/auto/${targetLang.code}`;
  document.cookie = `googtrans=${cookieValue}; path=/; domain=${domain};`;
  document.cookie = `googtrans=${cookieValue}; path=/;`;

  // Trigger Google Translate Select element if available on DOM
  const selectElem = document.querySelector('.goog-te-combo') as HTMLSelectElement | null;
  if (selectElem) {
    selectElem.value = targetLang.code;
    selectElem.dispatchEvent(new Event('change'));
  } else {
    // If google translate widget isn't mounted yet, trigger page refresh to apply cookie
    window.location.reload();
  }

  return targetLang;
};

// Initialize Google Translate Script silently in background
export const initGoogleTranslate = () => {
  if (document.getElementById('google-translate-script')) return;

  const currentLang = getCurrentLanguage();
  if (currentLang.code !== 'en') {
    const domain = window.location.hostname;
    const cookieValue = `/auto/${currentLang.code}`;
    document.cookie = `googtrans=${cookieValue}; path=/; domain=${domain};`;
    document.cookie = `googtrans=${cookieValue}; path=/;`;
  }

  // Create hidden google translate element container
  if (!document.getElementById('google_translate_element')) {
    const div = document.createElement('div');
    div.id = 'google_translate_element';
    div.style.display = 'none';
    document.body.appendChild(div);
  }

  // Define Google Translate Callback on window
  (window as any).googleTranslateElementInit = () => {
    if ((window as any).google && (window as any).google.translate) {
      new (window as any).google.translate.TranslateElement(
        {
          pageLanguage: 'en',
          autoDisplay: false,
          layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        'google_translate_element'
      );
    }
  };

  const script = document.createElement('script');
  script.id = 'google-translate-script';
  script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.body.appendChild(script);
};
