import React, { createContext, useContext, useState } from 'react';

type Lang = 'en' | 'hi' | 'mr';

const translations: Record<Lang, Record<string, string>> = {
  en: {
    requiredDocuments: 'Required Documents',
    viewUploaded: 'View',
    upload: 'Upload',
    uploading: 'Uploading...',
    allUploaded: 'All documents uploaded! Admin will review them shortly.',
    uploadSuccessful: 'Upload successful',
    uploadFailed: 'Upload failed',
    pleaseUpload: 'Please upload all required documents to proceed with your claim.',
    docsSubmitted: 'Docs Submitted',
    markDocsSubmitted: 'Mark Documents Submitted',
    documentsRequired: 'Documents Required',
  },
  hi: {
    requiredDocuments: 'आवश्यक दस्तावेज़',
    viewUploaded: 'देखें',
    upload: 'अपलोड करें',
    uploading: 'अपलोड हो रहा है...',
    allUploaded: 'सभी दस्तावेज़ अपलोड हो गए! प्रशासन उन्हें शीघ्र समीक्षा करेगा।',
    uploadSuccessful: 'अपलोड सफल',
    uploadFailed: 'अपलोड विफल',
    pleaseUpload: 'कृपया अपना दावा आगे बढ़ाने के लिए सभी आवश्यक दस्तावेज़ अपलोड करें।',
    docsSubmitted: 'दस्तावेज़ जमा किए गए',
    markDocsSubmitted: 'दस्तावेज़ जमा हुए का निशान लगाएँ',
    documentsRequired: 'दस्तावेज़ आवश्यक',
  },
  mr: {
    requiredDocuments: 'आवश्यक दस्तऐवज',
    viewUploaded: 'पहा',
    upload: 'अपलोड करा',
    uploading: 'अपलोड होत आहे...',
    allUploaded: 'सर्व दस्तऐवज अपलोड झाले! प्रशासन लवकरच त्यांचे परीक्षण करेल.',
    uploadSuccessful: 'अपलोड यशस्वी',
    uploadFailed: 'अपलोड अयशस्वी',
    pleaseUpload: 'कृपया आपला दाव्याला पुढे नेण्यासाठी सर्व आवश्यक दस्तऐवज अपलोड करा.',
    docsSubmitted: 'दस्तऐवज सादर केले',
    markDocsSubmitted: 'दस्तऐवज सादर झाले चिन्हांकित करा',
    documentsRequired: 'दस्तऐवज आवश्यक आहेत',
  }
};

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>('en');

  const t = (key: string) => {
    return translations[lang][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;
