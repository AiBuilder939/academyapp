import React, { createContext, useContext, useState } from 'react';

export type Language = 'en' | 'ku' | 'ar';

const translations = {
  en: {
    welcome: 'Welcome to AcademyStore',
    selectLanguage: 'Select your language to continue',
    english: 'English',
    kurdish: 'کوردی',
    arabic: 'العربية',
    register: 'Create Account',
    skip: 'Skip for Now',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    phone: 'Phone Number',
    phonePlaceholder: '770 000 0000',
    department: 'Department',
    selectDepartment: 'Select Department',
    stage: 'Academic Stage',
    selectStage: 'Select Stage',
    createAccount: 'Create Your Account',
    joinAcademy: 'Join thousands of verified students',
    dentistry: 'Dentistry',
    civil: 'Civil Engineering',
    architecture: 'Architecture',
    stage1: 'Stage 1',
    stage2: 'Stage 2',
    stage3: 'Stage 3',
    stage4: 'Stage 4',
    stage5: 'Stage 5',
    done: 'Done',
    cancel: 'Cancel',
    // Auth mode
    signUpTitle: 'Sign Up',
    loginTitle: 'Log In',
    toggleToLogin: 'Already have an account? Log In',
    toggleToSignUp: "Don't have an account? Sign Up",
    // Fields
    email: 'Email',
    emailPlaceholder: 'Enter your email',
    password: 'Password',
    passwordPlaceholder: 'Create a password',
    loginPasswordPlaceholder: 'Enter your password',
    // Social
    orContinueWith: 'Or continue with',
    // Validation
    emailInvalid: 'Please enter a valid email address',
    passwordTooShort: 'Password must be at least 6 characters',
    passwordRequired: 'Password is required',
    nameRequired: 'Full name is required',
    phoneInvalid: 'Enter a valid Iraqi number — 9 digits starting with 77, 75, or 78',
    // Success / error
    successMsg: 'Your account has been registered successfully.',
    otpSuccess: 'Verified!',
    successTitle: 'Welcome to AcademyStore! 🎉',
  },
  ku: {
    welcome: 'بەخێربێیت بۆ ئەکادیمی ستۆر',
    selectLanguage: 'زمانەکەت هەڵبژێرە بۆ بەردەوامبوون',
    english: 'English',
    kurdish: 'کوردی',
    arabic: 'العربية',
    register: 'دروستکردنی هەژمار',
    skip: 'تێپەڕاندن',
    fullName: 'ناوی تەواو',
    fullNamePlaceholder: 'ناوی تەواوت بنووسە',
    phone: 'ژمارەی مۆبایل',
    phonePlaceholder: '770 000 0000',
    department: 'بەشی خوێندن',
    selectDepartment: 'بەشی خوێندن هەڵبژێرە',
    stage: 'قۆناغ',
    selectStage: 'قۆناغ هەڵبژێرە',
    createAccount: 'ئەکاونتەکەت دروست بکە',
    joinAcademy: 'بچووە ناو هەزاران خوێندکاری پشتڕاستکراو',
    dentistry: 'پزیشکی ددان',
    civil: 'شارستانی',
    architecture: 'تەلارسازی',
    stage1: 'قۆناغی یەکەم',
    stage2: 'قۆناغی دووەم',
    stage3: 'قۆناغی سێیەم',
    stage4: 'قۆناغی چوارەم',
    stage5: 'قۆناغی پێنجەم',
    done: 'تەواو',
    cancel: 'پاشگەزبوونەوە',
    // Auth mode
    signUpTitle: 'تۆمارکردن',
    loginTitle: 'چوونەژوورەوە',
    toggleToLogin: 'پێشتر ئەکاونتت دروستکردووە؟ بچۆ ژوورەوە',
    toggleToSignUp: 'ئەکاونتت نییە؟ تۆمار بکە',
    // Fields
    email: 'ئیمەیل',
    emailPlaceholder: 'ئیمەیلەکەت بنووسە',
    password: 'پاسوۆرد',
    passwordPlaceholder: 'پاسوۆردێک دروست بکە',
    loginPasswordPlaceholder: 'پاسوۆردەکەت بنووسە',
    // Social
    orContinueWith: 'یاخود بەردەوامبە لەڕێگەی',
    // Validation
    emailInvalid: 'تکایە ئیمەیلێکی دروست بنووسە',
    passwordTooShort: 'پاسوۆرد دەبێت کەمتر لە ٦ پیت نەبێت',
    passwordRequired: 'پاسوۆرد پێویستە',
    nameRequired: 'ناوی تەواو پێویستە',
    phoneInvalid: 'ژمارەیەکی دروست بنووسە — ٩ ژمارە، دەستپێکردن لە 77، 75، یان 78',
    // Success / error
    successMsg: 'ئەکاونتەکەت بەسەرکەوتوویی تۆمارکرا.',
    otpSuccess: 'پشتڕاستکرایەوە!',
    successTitle: 'بەخێربێی بۆ ئەکادیمی ستۆر! 🎉',
  },
  ar: {
    welcome: 'أهلاً بك في أكاديمي ستور',
    selectLanguage: 'اختر لغتك للمتابعة',
    english: 'English',
    kurdish: 'کوردی',
    arabic: 'العربية',
    register: 'إنشاء حساب',
    skip: 'تخطي الآن',
    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'أدخل اسمك الكامل',
    phone: 'رقم الهاتف',
    phonePlaceholder: '770 000 0000',
    department: 'القسم الدراسي',
    selectDepartment: 'اختر القسم',
    stage: 'المرحلة الدراسية',
    selectStage: 'اختر المرحلة',
    createAccount: 'أنشئ حسابك',
    joinAcademy: 'انضم إلى آلاف الطلاب المعتمدين',
    dentistry: 'طب الأسنان',
    civil: 'الهندسة المدنية',
    architecture: 'الهندسة المعمارية',
    stage1: 'المرحلة الأولى',
    stage2: 'المرحلة الثانية',
    stage3: 'المرحلة الثالثة',
    stage4: 'المرحلة الرابعة',
    stage5: 'المرحلة الخامسة',
    done: 'تم',
    cancel: 'إلغاء',
    // Auth mode
    signUpTitle: 'إنشاء حساب',
    loginTitle: 'تسجيل الدخول',
    toggleToLogin: 'لديك حساب بالفعل؟ سجّل الدخول',
    toggleToSignUp: 'ليس لديك حساب؟ أنشئ واحداً',
    // Fields
    email: 'البريد الإلكتروني',
    emailPlaceholder: 'أدخل بريدك الإلكتروني',
    password: 'كلمة المرور',
    passwordPlaceholder: 'أنشئ كلمة مرور',
    loginPasswordPlaceholder: 'أدخل كلمة المرور',
    // Social
    orContinueWith: 'أو تابع بواسطة',
    // Validation
    emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح',
    passwordTooShort: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل',
    passwordRequired: 'كلمة المرور مطلوبة',
    nameRequired: 'الاسم الكامل مطلوب',
    phoneInvalid: 'أدخل رقماً عراقياً صحيحاً — 9 أرقام تبدأ بـ 77 أو 75 أو 78',
    // Success / error
    successMsg: 'تم تسجيل حسابك بنجاح.',
    otpSuccess: 'تم التحقق!',
    successTitle: 'مرحباً بك في أكاديمي ستور! 🎉',
  },
};

export type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  isRTL: false,
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const isRTL = language === 'ku' || language === 'ar';
  const setLanguage = (lang: Language) => setLanguageState(lang);
  const t = (key: TranslationKey): string =>
    (translations[language] as Record<string, string>)[key] ??
    (translations.en as Record<string, string>)[key] ?? key;

  return (
    <LanguageContext.Provider value={{ language, isRTL, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
