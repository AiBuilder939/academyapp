import React, { useState, useRef, useEffect, useCallback } from 'react';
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
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useLanguage } from '@/context/LanguageContext';
import colors from '@/constants/colors';

type PickerItem = { label: string; value: string };

// ─── Font helper ─────────────────────────────────────────────────────────────
function rtlFont(isRTL: boolean, weight: '400' | '500' | '600' | '700' = '400') {
  if (!isRTL)
    return { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '700': 'Inter_700Bold' }[weight];
  return { '400': 'Vazirmatn_400Regular', '500': 'Vazirmatn_500Medium', '600': 'Vazirmatn_600SemiBold', '700': 'Vazirmatn_700Bold' }[weight];
}

// ─── Toast ───────────────────────────────────────────────────────────────────
function Toast({ message, visible }: { message: string; visible: boolean }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: 340,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] });
  const opacity    = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1] });

  return (
    <Animated.View style={[toastStyles.wrap, { opacity, transform: [{ translateY }] }]} pointerEvents="none">
      <LinearGradient colors={['#B71C1C', '#E53935']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={toastStyles.inner}>
        <Feather name="alert-circle" size={18} color="#fff" />
        <Text style={toastStyles.text}>{message}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

const toastStyles = StyleSheet.create({
  wrap:  { position: 'absolute', top: 0, left: 16, right: 16, zIndex: 999 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.22, shadowRadius: 10, elevation: 12 },
  text:  { color: '#fff', fontSize: 13.5, fontFamily: 'Vazirmatn_500Medium', flex: 1, lineHeight: 24 },
});

// ─── OTP Modal ───────────────────────────────────────────────────────────────
const OTP_DURATION = 119; // 1:59
const DUMMY_CODE   = '1234';

function OTPModal({
  visible,
  phone,
  isRTL,
  onSuccess,
  onCancel,
}: {
  visible: boolean;
  phone: string;
  isRTL: boolean;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [digits, setDigits]   = useState(['', '', '', '']);
  const [error, setError]     = useState('');
  const [timeLeft, setTimeLeft] = useState(OTP_DURATION);
  const [shaking, setShaking]   = useState(false);
  const inputRefs = [
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
    useRef<TextInput>(null),
  ];
  const shakeAnim   = useRef(new Animated.Value(0)).current;
  const scaleAnim   = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);

  const f400 = rtlFont(isRTL, '400')!;
  const f600 = rtlFont(isRTL, '600')!;
  const f700 = rtlFont(isRTL, '700')!;
  const align = isRTL ? ('right' as const) : ('left' as const);
  const dir   = isRTL ? ('rtl' as const) : ('ltr' as const);

  // Animate in when opened
  useEffect(() => {
    if (visible) {
      setDigits(['', '', '', '']);
      setError('');
      setTimeLeft(OTP_DURATION);
      scaleAnim.setValue(0.85);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim,   { toValue: 1, tension: 70, friction: 9, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start(() => {
        setTimeout(() => inputRefs[0].current?.focus(), 100);
      });
    } else {
      timerRef.current && clearInterval(timerRef.current);
    }
  }, [visible]);

  // Countdown
  useEffect(() => {
    if (!visible) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current!); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => { timerRef.current && clearInterval(timerRef.current!); };
  }, [visible]);

  const mmss = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`;

  const handleDigit = (text: string, idx: number) => {
    const val = text.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    setError('');
    if (val && idx < 3) inputRefs[idx + 1].current?.focus();
  };

  const handleKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs[idx - 1].current?.focus();
    }
  };

  const shake = () => {
    setShaking(true);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 55, useNativeDriver: true }),
    ]).start(() => setShaking(false));
  };

  const handleVerify = () => {
    Keyboard.dismiss();
    const code = digits.join('');
    if (code.length < 4) { setError(t('otpInvalid')); shake(); return; }
    if (timeLeft === 0)  { setError(t('otpExpired')); shake(); return; }
    if (code !== DUMMY_CODE) { setError(t('otpInvalid')); shake(); setDigits(['', '', '', '']); setTimeout(() => inputRefs[0].current?.focus(), 80); return; }
    onSuccess();
  };

  const handleResend = () => {
    setDigits(['', '', '', '']);
    setError('');
    setTimeLeft(OTP_DURATION);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => { if (t <= 1) { clearInterval(timerRef.current!); return 0; } return t - 1; });
    }, 1000);
    setTimeout(() => inputRefs[0].current?.focus(), 80);
  };

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onCancel}>
      {/* Dim overlay */}
      <Animated.View style={[otpStyles.overlay, { opacity: opacityAnim }]}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onCancel} />
      </Animated.View>

      {/* Card */}
      <Animated.View
        style={[otpStyles.cardWrap, { transform: [{ scale: scaleAnim }, { translateX: shakeAnim }], opacity: opacityAnim }]}
        pointerEvents="box-none"
      >
        <View style={otpStyles.card}>
          {/* Top gradient strip */}
          <LinearGradient colors={['#1A237E', '#283593']} style={otpStyles.strip}>
            <View style={otpStyles.shieldWrap}>
              <LinearGradient colors={['#00BCD4', '#0097A7']} style={otpStyles.shieldGrad}>
                <Feather name="shield" size={22} color="#fff" />
              </LinearGradient>
            </View>
            <Text style={[otpStyles.title, { fontFamily: f700, writingDirection: dir }]}>{t('otpTitle')}</Text>
          </LinearGradient>

          <View style={otpStyles.body}>
            {/* Subtitle */}
            <Text style={[otpStyles.sentLine, { fontFamily: f400, textAlign: align, lineHeight: isRTL ? 28 : 20, writingDirection: dir }]}>
              {t('otpSent')}
            </Text>
            <Text style={[otpStyles.phoneNum, { fontFamily: f600, textAlign: 'center' }]} numberOfLines={1}>
              {phone || '—'}
            </Text>

            {/* 4 digit boxes */}
            <Animated.View style={[otpStyles.digitRow, { transform: [{ translateX: shakeAnim }] }]}>
              {digits.map((d, i) => (
                <TextInput
                  key={i}
                  ref={inputRefs[i]}
                  style={[otpStyles.digitBox, d && otpStyles.digitBoxFilled, error && otpStyles.digitBoxError]}
                  value={d}
                  onChangeText={(txt) => handleDigit(txt, i)}
                  onKeyPress={(e) => handleKeyPress(e, i)}
                  keyboardType="number-pad"
                  maxLength={1}
                  selectTextOnFocus
                  textAlign="center"
                />
              ))}
            </Animated.View>

            {/* Error */}
            {error ? (
              <View style={otpStyles.errorRow}>
                <Feather name="alert-circle" size={14} color="#E53935" />
                <Text style={[otpStyles.errorText, { fontFamily: f400, lineHeight: isRTL ? 26 : 18 }]}>{error}</Text>
              </View>
            ) : null}

            {/* Timer / Resend */}
            <View style={otpStyles.timerRow}>
              {timeLeft > 0 ? (
                <View style={otpStyles.timerBadge}>
                  <Feather name="clock" size={13} color="#1A237E" />
                  <Text style={[otpStyles.timerText, { fontFamily: 'Inter_600SemiBold' }]}>{mmss}</Text>
                </View>
              ) : (
                <TouchableOpacity onPress={handleResend} style={otpStyles.resendBtn} activeOpacity={0.7}>
                  <Feather name="refresh-cw" size={13} color="#00BCD4" />
                  <Text style={[otpStyles.resendText, { fontFamily: f600 }]}>{t('otpResend')}</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Dev hint */}
            <View style={otpStyles.hintBox}>
              <Feather name="info" size={12} color="#0097A7" />
              <Text style={otpStyles.hintText}>Dev: use code <Text style={{ fontFamily: 'Inter_700Bold' }}>1234</Text></Text>
            </View>

            {/* Buttons */}
            <View style={otpStyles.btnRow}>
              <TouchableOpacity style={otpStyles.cancelBtn} onPress={onCancel} activeOpacity={0.75}>
                <Text style={[otpStyles.cancelText, { fontFamily: f600, lineHeight: isRTL ? 28 : 20 }]}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleVerify} activeOpacity={0.85} style={{ flex: 1 }}>
                <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={otpStyles.verifyBtn}>
                  <Feather name="check-circle" size={16} color="#fff" />
                  <Text style={[otpStyles.verifyText, { fontFamily: f700, lineHeight: isRTL ? 30 : 22 }]}>{t('otpVerify')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const otpStyles = StyleSheet.create({
  overlay:   { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,12,46,0.65)' },
  cardWrap:  { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, pointerEvents: 'box-none' },
  card:      { width: '100%', maxWidth: 380, borderRadius: 24, overflow: 'hidden', backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.28, shadowRadius: 24, elevation: 28 },
  strip:     { alignItems: 'center', paddingTop: 28, paddingBottom: 24, paddingHorizontal: 20, gap: 12 },
  shieldWrap: {},
  shieldGrad: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title:     { fontSize: 18, color: '#fff', letterSpacing: 0.3 },
  body:      { padding: 24, gap: 12 },
  sentLine:  { fontSize: 13.5, color: '#6B7280' },
  phoneNum:  { fontSize: 16, color: '#1A237E', fontFamily: 'Inter_700Bold', letterSpacing: 1 },
  digitRow:  { flexDirection: 'row', justifyContent: 'center', gap: 12, marginVertical: 6 },
  digitBox:  { width: 58, height: 66, borderRadius: 16, borderWidth: 2, borderColor: '#E8EAF6', backgroundColor: '#F4F6FF', fontSize: 28, fontFamily: 'Inter_700Bold', color: '#1A237E', textAlign: 'center' },
  digitBoxFilled: { borderColor: '#00BCD4', backgroundColor: '#F0FDFF', shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.22, shadowRadius: 6, elevation: 3 },
  digitBoxError:  { borderColor: '#E53935', backgroundColor: '#FFF5F5' },
  errorRow:  { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  errorText: { color: '#E53935', fontSize: 13 },
  timerRow:  { alignItems: 'center' },
  timerBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EEF0FF', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  timerText: { fontSize: 14, color: '#1A237E' },
  resendBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  resendText: { fontSize: 14, color: '#00BCD4' },
  hintBox:   { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E0F7FA', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  hintText:  { fontSize: 12, color: '#0097A7', fontFamily: 'Inter_400Regular' },
  btnRow:    { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8EAF6', paddingVertical: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F9FF' },
  cancelText: { color: '#6B7280', fontSize: 15 },
  verifyBtn:  { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 14, shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.38, shadowRadius: 12, elevation: 8 },
  verifyText: { color: '#fff', fontSize: 15 },
});

// ─── Premium Custom Picker ────────────────────────────────────────────────────
function CustomPicker({
  value, placeholder, items, onSelect, isRTL, icon,
}: {
  value: string; placeholder: string; items: PickerItem[];
  onSelect: (val: string) => void; isRTL: boolean; icon: string;
}) {
  const [visible, setVisible] = useState(false);
  const sheetAnim   = useRef(new Animated.Value(0)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  const selected = items.find((i) => i.value === value);
  const hasValue = !!selected;
  const tf400 = rtlFont(isRTL, '400')!;
  const tf600 = rtlFont(isRTL, '600')!;
  const dir   = isRTL ? 'row-reverse' : 'row';
  const align = isRTL ? ('right' as const) : ('left' as const);
  const lineH = isRTL ? 30 : 22;

  const openSheet = () => {
    setVisible(true);
    sheetAnim.setValue(0); overlayAnim.setValue(0);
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
        style={[styles.trigger, { flexDirection: dir as any }, hasValue && styles.triggerActive]}
        onPress={openSheet}
        activeOpacity={0.82}
      >
        <View style={[styles.triggerIconWrap, hasValue && styles.triggerIconWrapActive]}>
          <Feather name={icon as any} size={16} color={hasValue ? '#00BCD4' : colors.light.primary} />
        </View>
        <Text
          style={[styles.triggerText, !hasValue && styles.triggerPlaceholder,
            { flex: 1, textAlign: align, fontFamily: tf400, lineHeight: lineH, marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}
          numberOfLines={1}
        >
          {hasValue ? selected!.label : placeholder}
        </Text>
        <Feather name="chevron-down" size={17} color={hasValue ? '#00BCD4' : colors.light.mutedForeground} />
      </TouchableOpacity>

      <Modal visible={visible} transparent statusBarTranslucent onRequestClose={() => closeSheet()}>
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => closeSheet()} />
        </Animated.View>
        <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetTranslate }] }]}>
          <View style={styles.sheetHandle} />
          <View style={[styles.sheetHeader, { flexDirection: dir as any }]}>
            <View style={styles.sheetIconBadge}>
              <Feather name={icon as any} size={15} color="#00BCD4" />
            </View>
            <Text style={[styles.sheetTitle, { fontFamily: tf600, textAlign: align, lineHeight: isRTL ? 32 : 24, marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>
              {placeholder}
            </Text>
          </View>
          <View style={styles.sheetDivider} />
          <FlatList
            data={items}
            keyExtractor={(item) => item.value}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isSel = item.value === value;
              return (
                <TouchableOpacity
                  style={[styles.option, { flexDirection: dir as any }, isSel && styles.optionSelected]}
                  onPress={() => closeSheet(() => onSelect(item.value))}
                  activeOpacity={0.75}
                >
                  {isSel && (
                    <LinearGradient colors={['#00BCD4', '#0097A7']} style={[styles.optionBar, isRTL ? { right: 0, left: undefined } : { left: 0 }]} />
                  )}
                  <Text style={[styles.optionText, isSel && styles.optionTextSelected, {
                    flex: 1, textAlign: align, fontFamily: isSel ? tf600 : tf400, lineHeight: isRTL ? 32 : 24,
                    paddingLeft: isRTL ? 0 : (isSel ? 20 : 24), paddingRight: isRTL ? (isSel ? 20 : 24) : 0,
                  }]}>
                    {item.label}
                  </Text>
                  {isSel && (
                    <View style={[styles.checkCircle, { marginLeft: isRTL ? 0 : 16, marginRight: isRTL ? 16 : 0 }]}>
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

// ─── Registration Screen ──────────────────────────────────────────────────────
export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useLanguage();

  const btnScale   = useRef(new Animated.Value(1)).current;
  const screenFade = useRef(new Animated.Value(1)).current;

  // Form state
  const [fullName,    setFullName]    = useState('');
  const [phone,       setPhone]       = useState('');
  const [department,  setDepartment]  = useState('');
  const [stage,       setStage]       = useState('');
  const [idImage,     setIdImage]     = useState<string | null>(null);

  // OTP state
  const [otpVisible,  setOtpVisible]  = useState(false);

  // Toast state
  const [toastMsg,    setToastMsg]    = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  // Fonts / layout
  const f400  = rtlFont(isRTL, '400')!;
  const f500  = rtlFont(isRTL, '500')!;
  const f600  = rtlFont(isRTL, '600')!;
  const f700  = rtlFont(isRTL, '700')!;
  const lh    = isRTL ? 30 : 22;
  const dir   = isRTL ? ('rtl' as const) : ('ltr' as const);
  const align = isRTL ? ('right' as const) : ('left' as const);
  const row   = isRTL ? 'row-reverse' : 'row';

  // ── Departments ──
  const departments: PickerItem[] = [
    { label: t('dentistry'),    value: 'dentistry' },
    { label: t('architecture'), value: 'architecture' },
    { label: t('civil'),        value: 'civil' },
  ];

  // ── Stages: Dentistry = 5, others = 4 ──
  const isDentistry = department === 'dentistry';
  const allStages: PickerItem[] = [
    { label: t('stage1'), value: 'stage1' },
    { label: t('stage2'), value: 'stage2' },
    { label: t('stage3'), value: 'stage3' },
    { label: t('stage4'), value: 'stage4' },
    { label: t('stage5'), value: 'stage5' },
  ];
  const stages = isDentistry ? allStages : allStages.slice(0, 4);

  const handleDepartmentChange = (val: string) => {
    if (val !== 'dentistry' && stage === 'stage5') setStage('');
    setDepartment(val);
  };

  // ── Toast helper ──
  const showToast = useCallback((msg: string) => {
    toastTimer.current && clearTimeout(toastTimer.current);
    setToastMsg(msg);
    setToastVisible(true);
    toastTimer.current = setTimeout(() => setToastVisible(false), 3200);
  }, []);

  // ── Image upload (images only) ──
  const handleUploadId = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { showToast('Permission needed – please allow photo library access.'); return; }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // JPEG / PNG / HEIC only
      allowsEditing: true,
      quality: 0.9,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    // Extra guard: reject anything that isn't an image mime
    const mime = (asset.mimeType ?? '').toLowerCase();
    if (mime && !mime.startsWith('image/')) {
      showToast(t('imageOnly'));
      return;
    }
    setIdImage(asset.uri);
  };

  // ── Navigation ──
  const handleBack = () => {
    Animated.timing(screenFade, { toValue: 0, duration: 300, useNativeDriver: true })
      .start(() => router.back());
  };

  // ── Register button → open OTP ──
  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1,    useNativeDriver: true }).start();

  const handleRegister = () => {
    pressOut();
    // Basic validation
    if (!fullName.trim()) { showToast(isRTL ? 'ناوی تەواو پێویستە' : 'Full name is required.'); return; }
    if (!phone.trim())    { showToast(isRTL ? 'ژمارەی مۆبایل پێویستە' : 'Phone number is required.'); return; }
    if (!department)      { showToast(isRTL ? 'بەشی خوێندن هەڵبژێرە' : 'Please select a department.'); return; }
    if (!stage)           { showToast(isRTL ? 'قۆناغ هەڵبژێرە' : 'Please select a stage.'); return; }
    Keyboard.dismiss();
    setOtpVisible(true);
  };

  // ── OTP verified ──
  const handleOtpSuccess = () => {
    setOtpVisible(false);
    // Simulate DB write: student_card_verified = idImage ? 'Pending' : null
    const status = idImage ? 'Pending' : 'None';
    // Small delay so modal closes gracefully, then show success
    setTimeout(() => {
      showToast(`${t('otpSuccess')} ${idImage ? `· ID: ${t('pendingBadge')}` : ''}`);
    }, 350);
  };

  return (
    <Animated.View style={[styles.root, { opacity: screenFade }]}>

      {/* Toast — absolutely positioned at top */}
      <View style={{ position: 'absolute', top: topPad + 56, left: 0, right: 0, zIndex: 999 }} pointerEvents="none">
        <Toast message={toastMsg} visible={toastVisible} />
      </View>

      {/* OTP Modal */}
      <OTPModal
        visible={otpVisible}
        phone={phone}
        isRTL={isRTL}
        onSuccess={handleOtpSuccess}
        onCancel={() => setOtpVisible(false)}
      />

      {/* ══ Header ══ */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E']}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <View style={[styles.headerRow, { flexDirection: row as any }]}>
          <TouchableOpacity onPress={handleBack} style={styles.backBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} activeOpacity={0.75}>
            <Feather name={isRTL ? 'arrow-right' : 'arrow-left'} size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { textAlign: align, fontFamily: f700, lineHeight: isRTL ? 36 : 28, writingDirection: dir }]}>
            {t('createAccount')}
          </Text>
        </View>
      </LinearGradient>

      {/* ══ Scrollable Form ══ */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Form Card ── */}
        <View style={styles.card}>
          {/* Full Name */}
          <View style={styles.field}>
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>{t('fullName')}</Text>
            <View style={[styles.inputRow, { flexDirection: row as any }]}>
              <Feather name="user" size={16} color={colors.light.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { textAlign: align, fontFamily: f400, lineHeight: lh }]}
                placeholder={t('fullNamePlaceholder')}
                placeholderTextColor={colors.light.mutedForeground}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize={isRTL ? 'none' : 'words'}
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.field}>
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>{t('phone')}</Text>
            <View style={[styles.inputRow, { flexDirection: row as any }]}>
              <Feather name="phone" size={16} color={colors.light.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { textAlign: align, fontFamily: f400, lineHeight: lh }]}
                placeholder={t('phonePlaceholder')}
                placeholderTextColor={colors.light.mutedForeground}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Department */}
          <View style={styles.field}>
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>{t('department')}</Text>
            <CustomPicker
              value={department}
              placeholder={t('selectDepartment')}
              items={departments}
              onSelect={handleDepartmentChange}
              isRTL={isRTL}
              icon="book-open"
            />
          </View>

          {/* Stage */}
          <View style={[styles.field, { marginBottom: 0 }]}>
            <View style={{ flexDirection: row as any, alignItems: 'center', marginBottom: 8 }}>
              <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir, marginBottom: 0, flex: 1 }]}>{t('stage')}</Text>
              {isDentistry && (
                <View style={styles.stage5Badge}>
                  <Text style={styles.stage5BadgeTxt}>+5</Text>
                </View>
              )}
            </View>
            <CustomPicker
              value={stage}
              placeholder={t('selectStage')}
              items={stages}
              onSelect={setStage}
              isRTL={isRTL}
              icon="layers"
            />
          </View>
        </View>

        {/* ── Upload Card ── */}
        <View style={styles.uploadCard}>
          <View style={[styles.uploadHeader, { flexDirection: row as any }]}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} style={styles.uploadBadge}>
              <Feather name="shield" size={17} color="#fff" />
            </LinearGradient>
            <View style={{ flex: 1, marginLeft: isRTL ? 0 : 12, marginRight: isRTL ? 12 : 0 }}>
              <Text style={[styles.uploadTitle, { textAlign: align, fontFamily: f700, lineHeight: isRTL ? 32 : 24, writingDirection: dir }]}>{t('uploadId')}</Text>
              <Text style={[styles.uploadSub, { textAlign: align, fontFamily: f400, lineHeight: isRTL ? 26 : 19, writingDirection: dir }]}>{t('uploadIdSub')}</Text>
            </View>
          </View>

          {/* Upload zone */}
          <TouchableOpacity onPress={handleUploadId} activeOpacity={0.8} style={styles.dashedZone}>
            {idImage ? (
              <>
                <View style={styles.uploadedRing}><Feather name="check-circle" size={34} color={colors.light.accent} /></View>
                <Text style={[styles.uploadedText, { fontFamily: f700 }]}>ID Card Uploaded ✓</Text>
                <Text style={[styles.uploadChangeTxt, { fontFamily: f400 }]}>{t('changeFile')}</Text>
              </>
            ) : (
              <>
                <View style={styles.uploadIconRing}><Feather name="upload-cloud" size={30} color={colors.light.primary} /></View>
                <Text style={[styles.uploadTapTxt, { fontFamily: f600, lineHeight: isRTL ? 30 : 22, writingDirection: dir, textAlign: 'center' }]}>{t('tapToUpload')}</Text>
                <View style={styles.discountBadge}>
                  <Text style={[styles.discountTxt, { fontFamily: f700 }]}>5% Lifetime Discount</Text>
                </View>
              </>
            )}
          </TouchableOpacity>

          {/* Pending review note — always shown once an ID is uploaded or as info */}
          <View style={[styles.pendingNote, { flexDirection: row as any }]}>
            <Feather name="info" size={14} color="#0097A7" style={{ marginTop: isRTL ? 3 : 1, flexShrink: 0 }} />
            <Text style={[styles.pendingNoteText, {
              fontFamily: f400, lineHeight: isRTL ? 26 : 18, writingDirection: dir, textAlign: align,
              marginLeft: isRTL ? 0 : 8, marginRight: isRTL ? 8 : 0,
            }]}>
              {t('pendingNote')}
            </Text>
          </View>

          {/* Image-only restriction note */}
          <View style={[styles.fileTypeNote, { flexDirection: row as any }]}>
            <Feather name="image" size={13} color="#6B7280" style={{ flexShrink: 0 }} />
            <Text style={[styles.fileTypeText, { fontFamily: f400, marginLeft: isRTL ? 0 : 6, marginRight: isRTL ? 6 : 0 }]}>
              JPG / PNG
            </Text>
          </View>
        </View>

        {/* ── Register Button ── */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity onPressIn={pressIn} onPressOut={pressOut} onPress={handleRegister} activeOpacity={1}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.registerBtn}>
              <Feather name="user-check" size={19} color="#fff" style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} />
              <Text style={[styles.registerBtnTxt, { fontFamily: f700, lineHeight: isRTL ? 34 : 26, writingDirection: dir }]}>{t('register')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Skip ── */}
        <TouchableOpacity style={styles.skipBtn} onPress={handleBack} activeOpacity={0.6}>
          <Text style={[styles.skipTxt, { fontFamily: f500, lineHeight: isRTL ? 30 : 22, writingDirection: dir }]}>{t('skip')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </Animated.View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const SHEET_RADIUS = 28;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F6FF' },

  // Header
  header: { paddingBottom: 22, paddingHorizontal: 20, shadowColor: '#1A237E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 10 },
  headerRow: { alignItems: 'center', gap: 14 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  headerTitle: { flex: 1, fontSize: 19, color: '#FFFFFF' },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { padding: 20, gap: 16 },

  // Form card
  card: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, shadowColor: '#1A237E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4 },
  field: { marginBottom: 18 },
  label: { fontSize: 13, color: colors.light.primary, marginBottom: 8, letterSpacing: 0.2 },

  // Text inputs
  inputRow: { alignItems: 'center', backgroundColor: '#F4F6FF', borderRadius: 14, borderWidth: 1.5, borderColor: '#E8EAF6', overflow: 'hidden' },
  inputIcon: { marginHorizontal: 14 },
  input: { flex: 1, paddingVertical: 13, paddingRight: 14, fontSize: 15, color: colors.light.foreground },

  // Stage 5 badge
  stage5Badge: { backgroundColor: '#E0F7FA', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: '#80DEEA' },
  stage5BadgeTxt: { fontSize: 11, color: '#0097A7', fontFamily: 'Inter_700Bold' },

  // Picker trigger
  trigger: { alignItems: 'center', backgroundColor: '#F4F6FF', borderRadius: 14, borderWidth: 1.5, borderColor: '#E8EAF6', paddingVertical: 13, paddingHorizontal: 14, minHeight: 52 },
  triggerActive: { borderColor: '#00BCD4', backgroundColor: '#F0FDFF', shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.18, shadowRadius: 8, elevation: 3 },
  triggerIconWrap: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#E8EAF6', alignItems: 'center', justifyContent: 'center' },
  triggerIconWrapActive: { backgroundColor: '#E0F7FA' },
  triggerText: { fontSize: 15, color: colors.light.foreground },
  triggerPlaceholder: { color: colors.light.mutedForeground },

  // Bottom sheet
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,12,46,0.55)' },
  sheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', borderTopLeftRadius: SHEET_RADIUS, borderTopRightRadius: SHEET_RADIUS, paddingTop: 12, maxHeight: '70%', shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.16, shadowRadius: 20, elevation: 24 },
  sheetHandle: { width: 40, height: 4, backgroundColor: '#DDE0F0', borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
  sheetHeader: { alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  sheetIconBadge: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#E0F7FA', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sheetTitle: { flex: 1, fontSize: 15, color: colors.light.primary },
  sheetDivider: { height: 1, backgroundColor: '#F0F2FF', marginBottom: 4 },

  // Options
  option: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24, position: 'relative', borderBottomWidth: 1, borderBottomColor: '#F4F6FF', overflow: 'hidden' },
  optionSelected: { backgroundColor: '#F0FDFF' },
  optionBar: { position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2 },
  optionText: { fontSize: 16, color: '#374151' },
  optionTextSelected: { color: '#0097A7' },
  checkCircle: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#00BCD4', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },

  // Upload card
  uploadCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, shadowColor: '#1A237E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4, gap: 14 },
  uploadHeader: { alignItems: 'flex-start' },
  uploadBadge: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  uploadTitle: { fontSize: 15, color: colors.light.primary },
  uploadSub: { fontSize: 12, color: colors.light.accent, marginTop: 4 },
  dashedZone: { borderWidth: 2, borderColor: '#C7DFFB', borderStyle: 'dashed', borderRadius: 16, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', backgroundColor: '#F8FBFF', gap: 10 },
  uploadIconRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E8EAF6', alignItems: 'center', justifyContent: 'center' },
  uploadTapTxt: { fontSize: 14, color: colors.light.primary },
  discountBadge: { backgroundColor: '#E0F7FA', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, borderWidth: 1, borderColor: '#B2EBF2' },
  discountTxt: { fontSize: 12, color: '#0097A7', letterSpacing: 0.3 },
  uploadedRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E0F7FA', alignItems: 'center', justifyContent: 'center' },
  uploadedText: { fontSize: 14, color: colors.light.accent },
  uploadChangeTxt: { fontSize: 12, color: colors.light.mutedForeground },

  // Pending note
  pendingNote: { alignItems: 'flex-start', backgroundColor: '#E0F7FA', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, borderColor: '#B2EBF2' },
  pendingNoteText: { flex: 1, fontSize: 12.5, color: '#00695C' },

  // File type note
  fileTypeNote: { alignItems: 'center', gap: 0 },
  fileTypeText: { fontSize: 12, color: '#9CA3AF', letterSpacing: 0.3 },

  // Register / Skip
  registerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 16, paddingVertical: 17, shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.40, shadowRadius: 14, elevation: 10 },
  registerBtnTxt: { color: '#FFFFFF', fontSize: 17, letterSpacing: 0.4 },
  skipBtn: { alignItems: 'center', paddingVertical: 14 },
  skipTxt: { fontSize: 15, color: colors.light.mutedForeground },
});
