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
    phonePlaceholder: 'e.g. 07501234567',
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
    // Account type
    accountType: 'Account Type',
    student: 'Student',
    teacher: 'Teacher',
    doctor: 'Doctor',
    regular: 'Regular',
    // OTP
    otpTitle: 'Verify Your Number',
    otpSent: 'We sent a 4-digit code to',
    otpVerify: 'Verify',
    otpResend: 'Resend Code',
    otpInvalid: 'Invalid code. Please try again.',
    otpExpired: 'Code expired. Please resend.',
    otpSuccess: 'Verified!',
    // Success
    successTitle: 'Welcome to AcademyStore! 🎉',
    successMsg: 'Your account has been registered successfully.',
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
    phonePlaceholder: '٠٧٥٠١٢٣٤٥٦٧',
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
    // Account type
    accountType: 'جۆری هەژمار',
    student: 'قوتابی',
    teacher: 'مامۆستا',
    doctor: 'دکتۆر',
    regular: 'کەسی ئاسایی',
    // OTP
    otpTitle: 'دڵنیاکردنەوەی ژمارەکەت',
    otpSent: 'کۆدی ٤ ژمارەیی نارد بۆ',
    otpVerify: 'پشتڕاستکردنەوە',
    otpResend: 'کۆد دووبارە بنێرە',
    otpInvalid: 'کۆدەکە هەڵەیە. دووبارە هەوڵبدەرەوە.',
    otpExpired: 'کۆدەکە بەسەرچووە. دووبارە بنێرە.',
    otpSuccess: 'پشتڕاستکرایەوە!',
    // Success
    successTitle: 'بەخێربێی بۆ ئەکادیمی ستۆر! 🎉',
    successMsg: 'ئەکاونتەکەت بەسەرکەوتوویی تۆمارکرا.',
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
    phonePlaceholder: '٠٧٥٠١٢٣٤٥٦٧',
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
    // Account type
    accountType: 'نوع الحساب',
    student: 'طالب',
    teacher: 'أستاذ',
    doctor: 'دكتور',
    regular: 'مستخدم عادي',
    // OTP
    otpTitle: 'تحقق من رقمك',
    otpSent: 'أرسلنا رمزاً مكوناً من 4 أرقام إلى',
    otpVerify: 'تحقق',
    otpResend: 'إعادة إرسال الرمز',
    otpInvalid: 'الرمز غير صحيح. حاول مرة أخرى.',
    otpExpired: 'انتهت صلاحية الرمز. أعد إرساله.',
    otpSuccess: 'تم التحقق!',
    // Success
    successTitle: 'مرحباً بك في أكاديمي ستور! 🎉',
    successMsg: 'تم تسجيل حسابك بنجاح.',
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
