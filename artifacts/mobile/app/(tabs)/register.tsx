import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  Animated,
  Platform,
  Keyboard,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/context/LanguageContext';

type Mode = 'signup' | 'login';
type PickerItem = { label: string; value: string };

// ─── Font helper ──────────────────────────────────────────────────────────────
function rtlFont(isRTL: boolean, w: '400' | '500' | '600' | '700' = '400') {
  if (!isRTL)
    return { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '700': 'Inter_700Bold' }[w];
  return { '400': 'Vazirmatn_400Regular', '500': 'Vazirmatn_500Medium', '600': 'Vazirmatn_600SemiBold', '700': 'Vazirmatn_700Bold' }[w];
}

// ─── Glass Label ──────────────────────────────────────────────────────────────
function GlassLabel({ text, font, isRTL }: { text: string; font: string; isRTL: boolean }) {
  return (
    <Text style={{
      fontFamily: font,
      fontSize: 12.5,
      color: 'rgba(255,255,255,0.65)',
      letterSpacing: 0.4,
      textAlign: isRTL ? 'right' : 'left',
      marginBottom: 8,
    }}>
      {text}
    </Text>
  );
}

// ─── Glass Text Input ─────────────────────────────────────────────────────────
function GlassInput({
  icon, value, onChange, placeholder, keyboard, isRTL, capitalize, onBlurExtra, hasError,
}: {
  icon: string; value: string; onChange: (v: string) => void;
  placeholder: string; keyboard?: any; isRTL: boolean; capitalize?: any;
  onBlurExtra?: () => void; hasError?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;
  const f400 = rtlFont(isRTL, '400')!;
  const row = isRTL ? 'row-reverse' : 'row';
  const align = isRTL ? ('right' as const) : ('left' as const);

  const onFocus = () => {
    setFocused(true);
    Animated.timing(glowAnim, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.timing(glowAnim, { toValue: 0, duration: 220, useNativeDriver: false }).start();
    onBlurExtra?.();
  };

  const borderColor = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.7)' : 'rgba(255,255,255,0.15)', hasError ? 'rgba(255,82,82,1)' : 'rgba(0,188,212,0.9)'] });
  const bg          = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.05)' : 'rgba(255,255,255,0.07)', hasError ? 'rgba(255,82,82,0.08)' : 'rgba(0,188,212,0.08)'] });

  return (
    <Animated.View style={[gi.wrap, { flexDirection: row as any, borderColor, backgroundColor: bg }]}>
      <Feather name={icon as any} size={17} color={focused ? (hasError ? '#FF5252' : '#00BCD4') : (hasError ? 'rgba(255,82,82,0.7)' : 'rgba(255,255,255,0.45)')} style={gi.icon} />
      <TextInput
        style={[gi.input, { textAlign: align, fontFamily: f400, lineHeight: isRTL ? 28 : 22, color: '#fff' }]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.32)"
        keyboardType={keyboard ?? 'default'}
        autoCapitalize={capitalize ?? (isRTL ? 'none' : 'words')}
        onFocus={onFocus}
        onBlur={onBlur}
      />
    </Animated.View>
  );
}
const gi = StyleSheet.create({
  wrap:  { alignItems: 'center', borderRadius: 14, borderWidth: 1.5, minHeight: 52, overflow: 'hidden' },
  icon:  { marginHorizontal: 14, flexShrink: 0 },
  input: { flex: 1, paddingVertical: 13, paddingRight: 14, fontSize: 15 },
});

// ─── Password Input (with show/hide eye) ──────────────────────────────────────
function PasswordInput({
  value, onChange, placeholder, isRTL, onBlurExtra, hasError,
}: {
  value: string; onChange: (v: string) => void;
  placeholder: string; isRTL: boolean;
  onBlurExtra?: () => void; hasError?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;
  const f400 = rtlFont(isRTL, '400')!;
  const align = isRTL ? ('right' as const) : ('left' as const);

  const onFocus = () => {
    setFocused(true);
    Animated.timing(glowAnim, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.timing(glowAnim, { toValue: 0, duration: 220, useNativeDriver: false }).start();
    onBlurExtra?.();
  };

  const borderColor = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.7)' : 'rgba(255,255,255,0.15)', hasError ? 'rgba(255,82,82,1)' : 'rgba(0,188,212,0.9)'] });
  const bg          = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.05)' : 'rgba(255,255,255,0.07)', hasError ? 'rgba(255,82,82,0.08)' : 'rgba(0,188,212,0.08)'] });

  return (
    <Animated.View style={[gi.wrap, { flexDirection: isRTL ? 'row-reverse' : 'row', borderColor, backgroundColor: bg }]}>
      <Feather name="lock" size={17} color={focused ? (hasError ? '#FF5252' : '#00BCD4') : (hasError ? 'rgba(255,82,82,0.7)' : 'rgba(255,255,255,0.45)')} style={gi.icon} />
      <TextInput
        style={[gi.input, { textAlign: align, fontFamily: f400, lineHeight: isRTL ? 28 : 22, color: '#fff' }]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="rgba(255,255,255,0.32)"
        autoCapitalize="none"
        secureTextEntry={!show}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      <TouchableOpacity onPress={() => setShow(s => !s)} style={pw.eyeBtn} activeOpacity={0.7}>
        <Feather name={show ? 'eye-off' : 'eye'} size={17} color={focused ? '#00BCD4' : 'rgba(255,255,255,0.45)'} />
      </TouchableOpacity>
    </Animated.View>
  );
}
const pw = StyleSheet.create({
  eyeBtn: { paddingHorizontal: 14, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});

// ─── Iraq Phone Input (+964, non-deletable prefix) ────────────────────────────
function PhoneInput({ value, onChange, isRTL, onBlurExtra, hasError }: {
  value: string; onChange: (v: string) => void; isRTL: boolean;
  onBlurExtra?: () => void; hasError?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;
  const f400 = rtlFont(isRTL, '400')!;
  const f600 = rtlFont(isRTL, '600')!;

  const onFocus = () => {
    setFocused(true);
    Animated.timing(glowAnim, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.timing(glowAnim, { toValue: 0, duration: 220, useNativeDriver: false }).start();
    onBlurExtra?.();
  };

  const borderColor = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.7)' : 'rgba(255,255,255,0.15)', hasError ? 'rgba(255,82,82,1)' : 'rgba(0,188,212,0.9)'] });
  const bg          = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [hasError ? 'rgba(255,82,82,0.05)' : 'rgba(255,255,255,0.07)', hasError ? 'rgba(255,82,82,0.08)' : 'rgba(0,188,212,0.08)'] });

  const handleChange = (text: string) => {
    // Strip non-digits, max 9 characters
    const digits = text.replace(/[^0-9]/g, '').slice(0, 9);
    onChange(digits);
  };

  return (
    <Animated.View style={[gi.wrap, { flexDirection: 'row', borderColor, backgroundColor: bg }]}>
      {/* Flag + country code — permanent, non-deletable */}
      <View style={ph.prefixWrap}>
        <Text style={ph.flag}>🇮🇶</Text>
        <Text style={[ph.prefix, { fontFamily: f600 }]}>+964</Text>
      </View>
      {/* Vertical divider */}
      <View style={ph.divider} />
      {/* Number input */}
      <TextInput
        style={[ph.input, { fontFamily: f400, color: '#fff', lineHeight: isRTL ? 28 : 22 }]}
        value={value}
        onChangeText={handleChange}
        placeholder="770 000 0000"
        placeholderTextColor="rgba(255,255,255,0.32)"
        keyboardType="number-pad"
        autoCapitalize="none"
        maxLength={9}
        onFocus={onFocus}
        onBlur={onBlur}
      />
    </Animated.View>
  );
}
const ph = StyleSheet.create({
  prefixWrap: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 10, gap: 6, flexShrink: 0 },
  flag:       { fontSize: 16 },
  prefix:     { fontSize: 15, color: '#fff', letterSpacing: 0.4 },
  divider:    { width: 1, height: 24, backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'center', marginRight: 4 },
  input:      { flex: 1, paddingVertical: 13, paddingHorizontal: 10, paddingRight: 14, fontSize: 15 },
});

// ─── Field-level inline error ─────────────────────────────────────────────────
function FieldError({ msg, visible, isRTL, font }: { msg: string; visible: boolean; isRTL: boolean; font: string }) {
  if (!visible) return null;
  return (
    <Text style={{ fontFamily: font, fontSize: 12, color: '#FF5252', marginTop: 6, textAlign: isRTL ? 'right' : 'left', lineHeight: isRTL ? 22 : 18 }}>
      {msg}
    </Text>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, visible, success }: { message: string; visible: boolean; success?: boolean }) {
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: 340,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
  }, [visible]);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] });
  const opacity    = anim.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });
  const gradColors: [string, string] = success
    ? ['#00897B', '#00BCD4']
    : ['#B71C1C', '#E53935'];
  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: 16, right: 16, zIndex: 999, opacity, transform: [{ translateY }] }} pointerEvents="none">
      <LinearGradient colors={gradColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18 }}>
        <Feather name={success ? 'check-circle' : 'alert-circle'} size={18} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 13.5, fontFamily: 'Vazirmatn_500Medium', flex: 1, lineHeight: 24 }}>{message}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

// ─── Custom Picker (glass trigger + animated bottom sheet) ────────────────────
function CustomPicker({ value, placeholder, items, onSelect, isRTL, icon }: {
  value: string; placeholder: string; items: PickerItem[];
  onSelect: (val: string) => void; isRTL: boolean; icon: string;
}) {
  const [visible, setVisible]   = useState(false);
  const sheetAnim   = useRef(new Animated.Value(0)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const selected = items.find(i => i.value === value);
  const hasValue = !!selected;
  const tf400 = rtlFont(isRTL, '400')!;
  const tf600 = rtlFont(isRTL, '600')!;
  const row   = isRTL ? 'row-reverse' : 'row';
  const align = isRTL ? ('right' as const) : ('left' as const);
  const lineH = isRTL ? 30 : 22;

  const openSheet = () => {
    setVisible(true); sheetAnim.setValue(0); overlayAnim.setValue(0);
    Animated.parallel([
      Animated.spring(sheetAnim,   { toValue: 1, tension: 65, friction: 10, useNativeDriver: true }),
      Animated.timing(overlayAnim, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  };
  const closeSheet = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(sheetAnim,   { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(overlayAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(() => { setVisible(false); cb?.(); });
  };
  const sheetTranslate = sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [300, 0] });

  return (
    <>
      <TouchableOpacity
        style={[cp.trigger, { flexDirection: row as any }, hasValue && cp.triggerActive]}
        onPress={openSheet}
        activeOpacity={0.82}
      >
        <View style={[cp.iconWrap, hasValue && cp.iconWrapActive]}>
          <Feather name={icon as any} size={16} color={hasValue ? '#00BCD4' : 'rgba(255,255,255,0.45)'} />
        </View>
        <Text style={[cp.triggerTxt, !hasValue && cp.placeholderTxt,
          { flex: 1, textAlign: align, fontFamily: tf400, lineHeight: lineH,
            marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}
          numberOfLines={1}>
          {hasValue ? selected!.label : placeholder}
        </Text>
        <Feather name="chevron-down" size={17} color={hasValue ? '#00BCD4' : 'rgba(255,255,255,0.35)'} />
      </TouchableOpacity>

      <Modal visible={visible} transparent statusBarTranslucent onRequestClose={() => closeSheet()}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5,12,46,0.65)', opacity: overlayAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => closeSheet()} />
        </Animated.View>
        <Animated.View style={[cp.sheet, { transform: [{ translateY: sheetTranslate }] }]}>
          <View style={cp.handle} />
          <View style={[cp.sheetHeader, { flexDirection: row as any }]}>
            <View style={cp.sheetBadge}><Feather name={icon as any} size={15} color="#00BCD4" /></View>
            <Text style={[cp.sheetTitle, { fontFamily: tf600, textAlign: align, lineHeight: isRTL ? 32 : 24,
              marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>{placeholder}</Text>
          </View>
          <View style={cp.divider} />
          <FlatList
            data={items}
            keyExtractor={i => i.value}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const sel = item.value === value;
              return (
                <TouchableOpacity
                  style={[cp.option, { flexDirection: row as any }, sel && cp.optionSel]}
                  onPress={() => closeSheet(() => onSelect(item.value))}
                  activeOpacity={0.75}
                >
                  {sel && <LinearGradient colors={['#00BCD4', '#0097A7']}
                    style={[cp.optionBar, isRTL ? { right: 0, left: undefined } : { left: 0 }]} />}
                  <Text style={[cp.optionTxt, sel && cp.optionTxtSel, {
                    flex: 1, textAlign: align, fontFamily: sel ? tf600 : tf400, lineHeight: isRTL ? 32 : 24,
                    paddingLeft: isRTL ? 0 : (sel ? 20 : 24), paddingRight: isRTL ? (sel ? 20 : 24) : 0,
                  }]}>{item.label}</Text>
                  {sel && (
                    <View style={[cp.checkCircle, { marginLeft: isRTL ? 0 : 16, marginRight: isRTL ? 16 : 0 }]}>
                      <Feather name="check" size={13} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
          />
          <View style={{ height: 20 }} />
        </Animated.View>
      </Modal>
    </>
  );
}
const cp = StyleSheet.create({
  trigger:        { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)', paddingVertical: 13, paddingHorizontal: 14, minHeight: 52 },
  triggerActive:  { borderColor: '#00BCD4', backgroundColor: 'rgba(0,188,212,0.1)' },
  iconWrap:       { width: 30, height: 30, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  iconWrapActive: { backgroundColor: 'rgba(0,188,212,0.18)' },
  triggerTxt:     { fontSize: 15, color: '#fff' },
  placeholderTxt: { color: 'rgba(255,255,255,0.38)' },
  sheet:          { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 12, maxHeight: '72%', shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 28 },
  handle:         { width: 40, height: 4, backgroundColor: '#DDE0F0', borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
  sheetHeader:    { alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  sheetBadge:     { width: 34, height: 34, borderRadius: 10, backgroundColor: '#E0F7FA', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sheetTitle:     { flex: 1, fontSize: 15, color: '#1A237E' },
  divider:        { height: 1, backgroundColor: '#F0F2FF', marginBottom: 4 },
  option:         { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: '#F4F6FF', overflow: 'hidden', position: 'relative' },
  optionSel:      { backgroundColor: '#F0FDFF' },
  optionBar:      { position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2 },
  optionTxt:      { fontSize: 16, color: '#374151' },
  optionTxtSel:   { color: '#0097A7' },
  checkCircle:    { width: 26, height: 26, borderRadius: 13, backgroundColor: '#00BCD4', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});

// ─── Social Login Row ─────────────────────────────────────────────────────────
function SocialRow({ f400, f500, isRTL }: { f400: string; f500: string; isRTL: boolean }) {
  const { t } = useLanguage();
  return (
    <View style={so.wrap}>
      {/* Divider */}
      <View style={so.dividerRow}>
        <View style={so.line} />
        <Text style={[so.orTxt, { fontFamily: f400 }]}>{t('orContinueWith')}</Text>
        <View style={so.line} />
      </View>

      {/* Round social buttons */}
      <View style={so.btnRow}>
        {/* Google */}
        <TouchableOpacity activeOpacity={0.82} style={so.socialBtnOuter}>
          <View style={[so.socialBtnInner, so.googleBtn]}>
            <Ionicons name="logo-google" size={26} color="#EA4335" />
          </View>
        </TouchableOpacity>

        {/* Apple */}
        <TouchableOpacity activeOpacity={0.82} style={so.socialBtnOuter}>
          <View style={[so.socialBtnInner, so.appleBtn]}>
            <Ionicons name="logo-apple" size={28} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const so = StyleSheet.create({
  wrap:           { gap: 20 },
  dividerRow:     { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line:           { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.15)' },
  orTxt:          { fontSize: 12.5, color: 'rgba(255,255,255,0.5)', letterSpacing: 0.3, textAlign: 'center' },
  btnRow:         { flexDirection: 'row', justifyContent: 'center', gap: 22 },
  socialBtnOuter: { borderRadius: 36 },
  socialBtnInner: {
    width: 64, height: 64, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
  },
  googleBtn: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#EA4335',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 6,
  },
  appleBtn: {
    backgroundColor: '#0D0D0D',
    borderColor: 'rgba(255,255,255,0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useLanguage();

  const [mode, setMode] = useState<Mode>('signup');
  const fadeAnim        = useRef(new Animated.Value(1)).current;
  const btnScale        = useRef(new Animated.Value(1)).current;

  // Sign Up state
  const [fullName,   setFullName]   = useState('');
  const [email,      setEmail]      = useState('');
  const [password,   setPassword]   = useState('');
  const [phone,      setPhone]      = useState('');
  const [department, setDepartment] = useState('');
  const [stage,      setStage]      = useState('');

  // Log In state
  const [loginEmail,    setLoginEmail]    = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // ── Touched flags (show errors only after user has left a field) ──
  const [nameTouched,           setNameTouched]           = useState(false);
  const [emailTouched,          setEmailTouched]          = useState(false);
  const [passwordTouched,       setPasswordTouched]       = useState(false);
  const [phoneTouched,          setPhoneTouched]          = useState(false);
  const [loginEmailTouched,     setLoginEmailTouched]     = useState(false);
  const [loginPasswordTouched,  setLoginPasswordTouched]  = useState(false);

  // ── Iraqi phone validation: exactly 9 digits, starts with 77 / 75 / 78 ──
  const validatePhone = (p: string) => {
    if (p.length !== 9) return false;
    const twoDigit = parseInt(p.slice(0, 2), 10);
    return [77, 75, 78].includes(twoDigit);
  };

  // ── Validation helpers ──
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const emailValid      = EMAIL_RE.test(email.trim());
  const loginEmailValid = EMAIL_RE.test(loginEmail.trim());
  const phoneValid      = validatePhone(phone);

  // ── Readiness booleans (drive button enabled/disabled) ──
  const signupReady = fullName.trim().length > 0 && emailValid && password.length >= 6 && phoneValid && !!department && !!stage;
  const loginReady  = loginEmailValid && loginPassword.length >= 6;

  // Toast state
  const [toastMsg, setToastMsg] = useState('');
  const [toastOn,  setToastOn]  = useState(false);
  const [toastOk,  setToastOk]  = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const f400  = rtlFont(isRTL, '400')!;
  const f500  = rtlFont(isRTL, '500')!;
  const f600  = rtlFont(isRTL, '600')!;
  const f700  = rtlFont(isRTL, '700')!;
  const dir   = isRTL ? ('rtl' as const) : ('ltr' as const);
  const align = isRTL ? ('right' as const) : ('left' as const);
  const row   = isRTL ? 'row-reverse' : 'row';

  // Department / Stage data
  const departments: PickerItem[] = [
    { label: t('dentistry'),    value: 'dentistry' },
    { label: t('architecture'), value: 'architecture' },
    { label: t('civil'),        value: 'civil' },
  ];
  const isDentistry = department === 'dentistry';
  const allStages: PickerItem[] = [
    { label: t('stage1'), value: 'stage1' },
    { label: t('stage2'), value: 'stage2' },
    { label: t('stage3'), value: 'stage3' },
    { label: t('stage4'), value: 'stage4' },
    { label: t('stage5'), value: 'stage5' },
  ];
  const stages = isDentistry ? allStages : allStages.slice(0, 4);

  const handleDeptChange = (val: string) => {
    if (val !== 'dentistry' && stage === 'stage5') setStage('');
    setDepartment(val);
  };

  const showToast = useCallback((msg: string, ok = false) => {
    toastTimer.current && clearTimeout(toastTimer.current);
    setToastMsg(msg); setToastOn(true); setToastOk(ok);
    toastTimer.current = setTimeout(() => setToastOn(false), 3200);
  }, []);

  // Animated mode switch (fade out → swap state → fade in)
  const switchMode = (next: Mode) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => {
      setMode(next);
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  };

  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1,    useNativeDriver: true }).start();

  const handleSignUp = () => {
    // Mark every field as touched so all errors surface at once
    setNameTouched(true); setEmailTouched(true); setPasswordTouched(true); setPhoneTouched(true);
    pressOut();
    Keyboard.dismiss();
    if (!signupReady) return;   // inline errors already visible
    if (!department) { showToast(isRTL ? 'بەشی خوێندن هەڵبژێرە' : 'Please select a department.'); return; }
    if (!stage)      { showToast(isRTL ? 'قۆناغ هەڵبژێرە' : 'Please select a stage.'); return; }
    showToast(isRTL ? 'بەخێربێی! ئەکاونتەکەت بەسەرکەوتوویی تۆمارکرا 🎉' : 'Welcome! Your account has been created successfully 🎉', true);
    setTimeout(() => router.replace({ pathname: '/(tabs)/shop', params: { name: fullName.trim(), dept: department } }), 1600);
  };

  const handleLogin = () => {
    setLoginEmailTouched(true); setLoginPasswordTouched(true);
    pressOut();
    Keyboard.dismiss();
    if (!loginReady) return;    // inline errors already visible
    showToast(isRTL ? 'بەخێربێی دووبارە! 👋' : 'Welcome back! 👋', true);
    setTimeout(() => router.replace({ pathname: '/(tabs)/shop', params: { name: loginEmail.split('@')[0], dept: '' } }), 1600);
  };

  const isSignup = mode === 'signup';

  return (
    <View style={{ flex: 1 }}>
      {/* Full-screen gradient background */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E', '#0A3080']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glow blobs */}
      <View style={s.blob1} />
      <View style={s.blob2} />

      {/* Toast notification */}
      <View style={{ position: 'absolute', top: topPad + 60, left: 0, right: 0, zIndex: 999 }} pointerEvents="none">
        <Toast message={toastMsg} visible={toastOn} success={toastOk} />
      </View>

      {/* ── Header ── */}
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        {/* Back + Title row */}
        <View style={[s.headerRow, { flexDirection: row as any }]}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} activeOpacity={0.75}>
            <Feather name={isRTL ? 'arrow-right' : 'arrow-left'} size={20} color="#fff" />
          </TouchableOpacity>
          <Animated.Text style={[s.headerTitle, { opacity: fadeAnim, textAlign: align, fontFamily: f700, lineHeight: isRTL ? 36 : 28, writingDirection: dir }]}>
            {isSignup ? t('signUpTitle') : t('loginTitle')}
          </Animated.Text>
        </View>

        {/* Mode toggle pill */}
        <TouchableOpacity
          onPress={() => switchMode(isSignup ? 'login' : 'signup')}
          activeOpacity={0.78}
          style={s.toggleBtn}
        >
          <Text style={[s.toggleTxt, { fontFamily: f400, lineHeight: isRTL ? 30 : 20, writingDirection: dir }]}>
            {isSignup ? t('toggleToLogin') : t('toggleToSignUp')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Animated Form Area ── */}
      <Animated.ScrollView
        style={[{ flex: 1 }, { opacity: fadeAnim }]}
        contentContainerStyle={[s.scrollContent, { paddingBottom: botPad + 32 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {isSignup ? (
          <>
            {/* ─ Sign Up fields ─ */}
            <View style={s.glassSection}>
              {/* Full Name */}
              <View style={s.field}>
                <GlassLabel text={t('fullName')} font={f600} isRTL={isRTL} />
                <GlassInput icon="user" value={fullName} onChange={setFullName}
                  placeholder={t('fullNamePlaceholder')} isRTL={isRTL}
                  onBlurExtra={() => setNameTouched(true)}
                  hasError={nameTouched && fullName.trim().length === 0} />
                <FieldError
                  msg={t('nameRequired')}
                  visible={nameTouched && fullName.trim().length === 0}
                  isRTL={isRTL} font={f400} />
              </View>

              {/* Email */}
              <View style={s.field}>
                <GlassLabel text={t('email')} font={f600} isRTL={isRTL} />
                <GlassInput icon="mail" value={email} onChange={setEmail}
                  placeholder={t('emailPlaceholder')} keyboard="email-address"
                  isRTL={isRTL} capitalize="none"
                  onBlurExtra={() => setEmailTouched(true)}
                  hasError={emailTouched && !emailValid} />
                <FieldError
                  msg={t('emailInvalid')}
                  visible={emailTouched && !emailValid}
                  isRTL={isRTL} font={f400} />
              </View>

              {/* Password */}
              <View style={s.field}>
                <GlassLabel text={t('password')} font={f600} isRTL={isRTL} />
                <PasswordInput value={password} onChange={setPassword}
                  placeholder={t('passwordPlaceholder')} isRTL={isRTL}
                  onBlurExtra={() => setPasswordTouched(true)}
                  hasError={passwordTouched && password.length > 0 && password.length < 6} />
                <FieldError
                  msg={t('passwordTooShort')}
                  visible={passwordTouched && password.length > 0 && password.length < 6}
                  isRTL={isRTL} font={f400} />
                <FieldError
                  msg={t('passwordRequired')}
                  visible={passwordTouched && password.length === 0}
                  isRTL={isRTL} font={f400} />
              </View>

              {/* Phone */}
              <View style={s.field}>
                <GlassLabel text={t('phone')} font={f600} isRTL={isRTL} />
                <PhoneInput value={phone} onChange={setPhone} isRTL={isRTL}
                  onBlurExtra={() => setPhoneTouched(true)} hasError={phoneTouched && !phoneValid} />
                <FieldError
                  msg={t('phoneInvalid')}
                  visible={phoneTouched && !phoneValid}
                  isRTL={isRTL} font={f400} />
              </View>

              {/* Department */}
              <View style={s.field}>
                <GlassLabel text={t('department')} font={f600} isRTL={isRTL} />
                <CustomPicker value={department} placeholder={t('selectDepartment')}
                  items={departments} onSelect={handleDeptChange} isRTL={isRTL} icon="book-open" />
              </View>

              {/* Stage */}
              <View style={[s.field, { marginBottom: 0 }]}>
                <View style={{ flexDirection: row as any, alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ flex: 1, fontFamily: f600, fontSize: 12.5, color: 'rgba(255,255,255,0.65)', letterSpacing: 0.4, textAlign: align }}>
                    {t('stage')}
                  </Text>
                  {isDentistry && (
                    <View style={s.stage5Badge}>
                      <Text style={{ fontSize: 11, color: '#0097A7', fontFamily: 'Inter_700Bold' }}>+5</Text>
                    </View>
                  )}
                </View>
                <CustomPicker value={stage} placeholder={t('selectStage')}
                  items={stages} onSelect={setStage} isRTL={isRTL} icon="layers" />
              </View>
            </View>

            {/* Sign Up button */}
            <Animated.View style={{ transform: [{ scale: btnScale }], opacity: signupReady ? 1 : 0.55 }}>
              <TouchableOpacity onPressIn={pressIn} onPressOut={pressOut} onPress={handleSignUp} activeOpacity={1}>
                <LinearGradient
                  colors={signupReady ? ['#00BCD4', '#0097A7'] : ['#4A5568', '#2D3748']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.submitBtn}>
                  <Feather name="user-check" size={19} color="#fff" style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} />
                  <Text style={[s.submitBtnTxt, { fontFamily: f700, lineHeight: isRTL ? 34 : 26, writingDirection: dir }]}>
                    {t('signUpTitle')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </>
        ) : (
          <>
            {/* ─ Log In fields ─ */}
            <View style={s.glassSection}>
              {/* Email */}
              <View style={s.field}>
                <GlassLabel text={t('email')} font={f600} isRTL={isRTL} />
                <GlassInput icon="mail" value={loginEmail} onChange={setLoginEmail}
                  placeholder={t('emailPlaceholder')} keyboard="email-address"
                  isRTL={isRTL} capitalize="none"
                  onBlurExtra={() => setLoginEmailTouched(true)}
                  hasError={loginEmailTouched && !loginEmailValid} />
                <FieldError
                  msg={t('emailInvalid')}
                  visible={loginEmailTouched && !loginEmailValid}
                  isRTL={isRTL} font={f400} />
              </View>

              {/* Password */}
              <View style={[s.field, { marginBottom: 0 }]}>
                <GlassLabel text={t('password')} font={f600} isRTL={isRTL} />
                <PasswordInput value={loginPassword} onChange={setLoginPassword}
                  placeholder={t('loginPasswordPlaceholder')} isRTL={isRTL}
                  onBlurExtra={() => setLoginPasswordTouched(true)}
                  hasError={loginPasswordTouched && loginPassword.length > 0 && loginPassword.length < 6} />
                <FieldError
                  msg={t('passwordTooShort')}
                  visible={loginPasswordTouched && loginPassword.length > 0 && loginPassword.length < 6}
                  isRTL={isRTL} font={f400} />
                <FieldError
                  msg={t('passwordRequired')}
                  visible={loginPasswordTouched && loginPassword.length === 0}
                  isRTL={isRTL} font={f400} />
              </View>
            </View>

            {/* Log In button */}
            <Animated.View style={{ transform: [{ scale: btnScale }], opacity: loginReady ? 1 : 0.55 }}>
              <TouchableOpacity onPressIn={pressIn} onPressOut={pressOut} onPress={handleLogin} activeOpacity={1}>
                <LinearGradient
                  colors={loginReady ? ['#00BCD4', '#0097A7'] : ['#4A5568', '#2D3748']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.submitBtn}>
                  <Feather name="log-in" size={19} color="#fff" style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} />
                  <Text style={[s.submitBtnTxt, { fontFamily: f700, lineHeight: isRTL ? 34 : 26, writingDirection: dir }]}>
                    {t('loginTitle')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </>
        )}

        {/* ─ Social logins — shown on both screens ─ */}
        <SocialRow f400={f400} f500={f500} isRTL={isRTL} />

        {/* Skip */}
        <TouchableOpacity style={s.skipBtn} onPress={() => router.back()} activeOpacity={0.6}>
          <Text style={[s.skipTxt, { fontFamily: f500, lineHeight: isRTL ? 30 : 22, writingDirection: dir }]}>
            {t('skip')}
          </Text>
        </TouchableOpacity>
      </Animated.ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Background blobs
  blob1: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: 'rgba(0,188,212,0.08)', top: -80, right: -100 },
  blob2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(26,35,126,0.35)', bottom: 60, left: -80 },

  // Header
  header:      { paddingHorizontal: 20, paddingBottom: 10 },
  headerRow:   { alignItems: 'center', gap: 14 },
  backBtn:     { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  headerTitle: { flex: 1, fontSize: 20, color: '#fff', letterSpacing: 0.2 },

  // Mode toggle pill
  toggleBtn: {
    alignSelf: 'center',
    marginTop: 14,
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: 'rgba(0,188,212,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(0,188,212,0.35)',
  },
  toggleTxt: { fontSize: 13.5, color: '#4DD0E1', textAlign: 'center' },

  // Scroll form
  scrollContent: { paddingHorizontal: 20, paddingTop: 18, gap: 16 },

  // Glassmorphic card
  glassSection: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 20,
    shadowColor: 'rgba(0,188,212,0.15)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 0,
  },

  field:       { marginBottom: 18 },
  stage5Badge: { backgroundColor: 'rgba(0,188,212,0.18)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(0,188,212,0.4)' },

  // Submit button
  submitBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 18, paddingVertical: 18, shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 12 },
  submitBtnTxt: { color: '#fff', fontSize: 17, letterSpacing: 0.4 },

  // Skip
  skipBtn: { alignItems: 'center', paddingVertical: 14 },
  skipTxt: { fontSize: 15, color: 'rgba(255,255,255,0.4)' },
});
