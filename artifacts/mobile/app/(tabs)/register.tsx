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
import { useLanguage } from '@/context/LanguageContext';

type PickerItem = { label: string; value: string };
type AccountRole = 'student' | 'teacher' | 'doctor' | 'regular';

// ─── Font helper ──────────────────────────────────────────────────────────────
function rtlFont(isRTL: boolean, w: '400' | '500' | '600' | '700' = '400') {
  if (!isRTL)
    return { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '700': 'Inter_700Bold' }[w];
  return { '400': 'Vazirmatn_400Regular', '500': 'Vazirmatn_500Medium', '600': 'Vazirmatn_600SemiBold', '700': 'Vazirmatn_700Bold' }[w];
}

// ─── Glass input row ──────────────────────────────────────────────────────────
function GlassInput({
  icon, value, onChange, placeholder, keyboard, isRTL, capitalize,
}: {
  icon: string; value: string; onChange: (v: string) => void;
  placeholder: string; keyboard?: any; isRTL: boolean; capitalize?: any;
}) {
  const [focused, setFocused] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;
  const f400 = rtlFont(isRTL, '400')!;
  const row  = isRTL ? 'row-reverse' : 'row';
  const align = isRTL ? ('right' as const) : ('left' as const);

  const onFocus = () => {
    setFocused(true);
    Animated.timing(glowAnim, { toValue: 1, duration: 220, useNativeDriver: false }).start();
  };
  const onBlur = () => {
    setFocused(false);
    Animated.timing(glowAnim, { toValue: 0, duration: 220, useNativeDriver: false }).start();
  };

  const borderColor = glowAnim.interpolate({ inputRange: [0, 1], outputRange: ['rgba(255,255,255,0.15)', 'rgba(0,188,212,0.9)'] });
  const bg          = glowAnim.interpolate({ inputRange: [0, 1], outputRange: ['rgba(255,255,255,0.07)', 'rgba(0,188,212,0.08)'] });

  return (
    <Animated.View style={[gi.wrap, { flexDirection: row as any, borderColor, backgroundColor: bg }]}>
      <Feather name={icon as any} size={17} color={focused ? '#00BCD4' : 'rgba(255,255,255,0.45)'} style={gi.icon} />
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

// ─── Glass label ──────────────────────────────────────────────────────────────
function GlassLabel({ text, font, isRTL }: { text: string; font: string; isRTL: boolean }) {
  return (
    <Text style={{ fontFamily: font, fontSize: 12.5, color: 'rgba(255,255,255,0.65)', letterSpacing: 0.4,
      textAlign: isRTL ? 'right' : 'left', marginBottom: 8 }}>
      {text}
    </Text>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ message, visible }: { message: string; visible: boolean }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: visible ? 1 : 0, duration: 340, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [visible]);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-80, 0] });
  const opacity    = anim.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });
  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: 16, right: 16, zIndex: 999, opacity, transform: [{ translateY }] }} pointerEvents="none">
      <LinearGradient colors={['#B71C1C', '#E53935']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18 }}>
        <Feather name="alert-circle" size={18} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 13.5, fontFamily: 'Vazirmatn_500Medium', flex: 1, lineHeight: 24 }}>{message}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

// ─── OTP Modal ────────────────────────────────────────────────────────────────
const OTP_DURATION = 119;
const DUMMY_CODE   = '1234';

function OTPModal({ visible, phone, isRTL, onSuccess, onCancel }: {
  visible: boolean; phone: string; isRTL: boolean; onSuccess: () => void; onCancel: () => void;
}) {
  const { t } = useLanguage();
  const [digits,   setDigits]   = useState(['', '', '', '']);
  const [error,    setError]    = useState('');
  const [timeLeft, setTimeLeft] = useState(OTP_DURATION);
  const inputRefs  = [useRef<TextInput>(null), useRef<TextInput>(null), useRef<TextInput>(null), useRef<TextInput>(null)];
  const shakeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim  = useRef(new Animated.Value(0.85)).current;
  const opacAnim   = useRef(new Animated.Value(0)).current;
  const timerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  const f400 = rtlFont(isRTL, '400')!;
  const f600 = rtlFont(isRTL, '600')!;
  const f700 = rtlFont(isRTL, '700')!;
  const align = isRTL ? ('right' as const) : ('left' as const);
  const dir   = isRTL ? ('rtl' as const) : ('ltr' as const);

  useEffect(() => {
    if (visible) {
      setDigits(['', '', '', '']); setError(''); setTimeLeft(OTP_DURATION);
      scaleAnim.setValue(0.85); opacAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim,  { toValue: 1, tension: 70, friction: 9, useNativeDriver: true }),
        Animated.timing(opacAnim,   { toValue: 1, duration: 280, useNativeDriver: true }),
      ]).start(() => setTimeout(() => inputRefs[0].current?.focus(), 100));
    } else { timerRef.current && clearInterval(timerRef.current); }
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current!); return 0; } return t - 1; }), 1000);
    return () => { timerRef.current && clearInterval(timerRef.current!); };
  }, [visible]);

  const mmss = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`;

  const handleDigit = (text: string, idx: number) => {
    const val = text.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits]; next[idx] = val; setDigits(next); setError('');
    if (val && idx < 3) inputRefs[idx + 1].current?.focus();
  };
  const handleKey = (e: any, idx: number) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[idx] && idx > 0) inputRefs[idx - 1].current?.focus();
  };
  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8,   duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,   duration: 55, useNativeDriver: true }),
    ]).start();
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
    setDigits(['', '', '', '']); setError(''); setTimeLeft(OTP_DURATION);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current!); return 0; } return t - 1; }), 1000);
    setTimeout(() => inputRefs[0].current?.focus(), 80);
  };

  if (!visible) return null;
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onCancel}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5,12,46,0.72)', opacity: opacAnim }]}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onCancel} />
      </Animated.View>
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24,
        transform: [{ scale: scaleAnim }, { translateX: shakeAnim }], opacity: opacAnim }} pointerEvents="box-none">
        <View style={otp.card}>
          <LinearGradient colors={['#1A237E', '#283593']} style={otp.strip}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} style={otp.shieldGrad}>
              <Feather name="shield" size={22} color="#fff" />
            </LinearGradient>
            <Text style={[otp.title, { fontFamily: f700 }]}>{t('otpTitle')}</Text>
          </LinearGradient>
          <View style={otp.body}>
            <Text style={[otp.sentLine, { fontFamily: f400, textAlign: align, lineHeight: isRTL ? 26 : 20 }]}>{t('otpSent')}</Text>
            <Text style={[otp.phone, { fontFamily: 'Inter_700Bold', textAlign: 'center' }]}>{phone || '—'}</Text>
            <Animated.View style={[otp.digitRow, { transform: [{ translateX: shakeAnim }] }]}>
              {digits.map((d, i) => (
                <TextInput key={i} ref={inputRefs[i]}
                  style={[otp.digitBox, d && otp.digitBoxFilled, error && otp.digitBoxError]}
                  value={d} onChangeText={txt => handleDigit(txt, i)} onKeyPress={e => handleKey(e, i)}
                  keyboardType="number-pad" maxLength={1} selectTextOnFocus textAlign="center" />
              ))}
            </Animated.View>
            {!!error && <View style={otp.errRow}><Feather name="alert-circle" size={14} color="#E53935" /><Text style={[otp.errTxt, { fontFamily: f400, lineHeight: isRTL ? 26 : 18 }]}>{error}</Text></View>}
            <View style={{ alignItems: 'center' }}>
              {timeLeft > 0
                ? <View style={otp.timerBadge}><Feather name="clock" size={13} color="#1A237E" /><Text style={[otp.timerTxt, { fontFamily: 'Inter_600SemiBold' }]}>{mmss}</Text></View>
                : <TouchableOpacity onPress={handleResend} style={otp.resendBtn} activeOpacity={0.7}><Feather name="refresh-cw" size={13} color="#00BCD4" /><Text style={[otp.resendTxt, { fontFamily: f600 }]}>{t('otpResend')}</Text></TouchableOpacity>
              }
            </View>
            <View style={otp.hint}><Feather name="info" size={12} color="#0097A7" /><Text style={{ fontSize: 12, color: '#0097A7', fontFamily: 'Inter_400Regular' }}>Dev: use code <Text style={{ fontFamily: 'Inter_700Bold' }}>1234</Text></Text></View>
            <View style={otp.btnRow}>
              <TouchableOpacity style={otp.cancelBtn} onPress={onCancel} activeOpacity={0.75}>
                <Text style={[otp.cancelTxt, { fontFamily: f600, lineHeight: isRTL ? 28 : 20 }]}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleVerify} activeOpacity={0.85} style={{ flex: 1 }}>
                <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={otp.verifyBtn}>
                  <Feather name="check-circle" size={16} color="#fff" />
                  <Text style={[otp.verifyTxt, { fontFamily: f700, lineHeight: isRTL ? 30 : 22 }]}>{t('otpVerify')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const otp = StyleSheet.create({
  card:        { width: '100%', maxWidth: 380, borderRadius: 24, overflow: 'hidden', backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.3, shadowRadius: 24, elevation: 28 },
  strip:       { alignItems: 'center', paddingTop: 28, paddingBottom: 24, paddingHorizontal: 20, gap: 12 },
  shieldGrad:  { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title:       { fontSize: 18, color: '#fff', letterSpacing: 0.3 },
  body:        { padding: 24, gap: 12 },
  sentLine:    { fontSize: 13.5, color: '#6B7280' },
  phone:       { fontSize: 16, color: '#1A237E', letterSpacing: 1 },
  digitRow:    { flexDirection: 'row', justifyContent: 'center', gap: 12, marginVertical: 6 },
  digitBox:    { width: 58, height: 66, borderRadius: 16, borderWidth: 2, borderColor: '#E8EAF6', backgroundColor: '#F4F6FF', fontSize: 28, fontFamily: 'Inter_700Bold', color: '#1A237E', textAlign: 'center' },
  digitBoxFilled: { borderColor: '#00BCD4', backgroundColor: '#F0FDFF' },
  digitBoxError:  { borderColor: '#E53935', backgroundColor: '#FFF5F5' },
  errRow:      { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' },
  errTxt:      { color: '#E53935', fontSize: 13 },
  timerBadge:  { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EEF0FF', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  timerTxt:    { fontSize: 14, color: '#1A237E' },
  resendBtn:   { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
  resendTxt:   { fontSize: 14, color: '#00BCD4' },
  hint:        { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E0F7FA', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  btnRow:      { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn:   { flex: 1, borderRadius: 14, borderWidth: 1.5, borderColor: '#E8EAF6', paddingVertical: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F9FF' },
  cancelTxt:   { color: '#6B7280', fontSize: 15 },
  verifyBtn:   { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 14, paddingVertical: 14 },
  verifyTxt:   { color: '#fff', fontSize: 15 },
});

// ─── Account Type Selector ────────────────────────────────────────────────────
type RoleOption = { key: AccountRole; icon: string };
const ROLES: RoleOption[] = [
  { key: 'student', icon: 'book-open' },
  { key: 'teacher', icon: 'users' },
  { key: 'doctor',  icon: 'heart' },
  { key: 'regular', icon: 'user' },
];

function RoleSelector({ value, onChange, isRTL }: {
  value: AccountRole; onChange: (r: AccountRole) => void; isRTL: boolean;
}) {
  const { t } = useLanguage();
  const f600 = rtlFont(isRTL, '600')!;
  const f400 = rtlFont(isRTL, '400')!;
  const scaleAnims = useRef(ROLES.map(() => new Animated.Value(1))).current;

  const press = (idx: number) => {
    Animated.spring(scaleAnims[idx], { toValue: 0.92, useNativeDriver: true, speed: 40 }).start(() =>
      Animated.spring(scaleAnims[idx], { toValue: 1, useNativeDriver: true, speed: 30 }).start()
    );
  };

  return (
    <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 8 }}>
      {ROLES.map((r, idx) => {
        const active = r.key === value;
        return (
          <Animated.View key={r.key} style={[{ flex: 1 }, { transform: [{ scale: scaleAnims[idx] }] }]}>
            <TouchableOpacity
              onPress={() => { press(idx); onChange(r.key); }}
              activeOpacity={0.85}
              style={{ borderRadius: 14, overflow: 'hidden' }}
            >
              {active
                ? <LinearGradient colors={['#00BCD4', '#0097A7']} style={rs.pill}>
                    <Feather name={r.icon as any} size={16} color="#fff" />
                    <Text style={[rs.pillTxt, { fontFamily: f600, lineHeight: isRTL ? 26 : 18, color: '#fff' }]} numberOfLines={1}>
                      {t(r.key)}
                    </Text>
                  </LinearGradient>
                : <View style={[rs.pill, rs.pillInactive]}>
                    <Feather name={r.icon as any} size={16} color="rgba(255,255,255,0.55)" />
                    <Text style={[rs.pillTxt, { fontFamily: f400, lineHeight: isRTL ? 26 : 18, color: 'rgba(255,255,255,0.65)' }]} numberOfLines={1}>
                      {t(r.key)}
                    </Text>
                  </View>
              }
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
}
const rs = StyleSheet.create({
  pill:        { alignItems: 'center', justifyContent: 'center', paddingVertical: 11, paddingHorizontal: 4, gap: 5, borderRadius: 14 },
  pillInactive:{ backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.13)' },
  pillTxt:     { fontSize: 12, textAlign: 'center' },
});

// ─── Glass Picker Trigger + Bottom Sheet ─────────────────────────────────────
function CustomPicker({ value, placeholder, items, onSelect, isRTL, icon }: {
  value: string; placeholder: string; items: PickerItem[];
  onSelect: (val: string) => void; isRTL: boolean; icon: string;
}) {
  const [visible, setVisible] = useState(false);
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
      {/* Glass trigger */}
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

      {/* Bottom-sheet modal — white for legibility */}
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
                  {sel && <View style={[cp.checkCircle, { marginLeft: isRTL ? 0 : 16, marginRight: isRTL ? 16 : 0 }]}>
                    <Feather name="check" size={13} color="#fff" />
                  </View>}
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
  trigger:       { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)', paddingVertical: 13, paddingHorizontal: 14, minHeight: 52 },
  triggerActive: { borderColor: '#00BCD4', backgroundColor: 'rgba(0,188,212,0.1)' },
  iconWrap:      { width: 30, height: 30, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  iconWrapActive:{ backgroundColor: 'rgba(0,188,212,0.18)' },
  triggerTxt:    { fontSize: 15, color: '#fff' },
  placeholderTxt:{ color: 'rgba(255,255,255,0.38)' },
  // Sheet
  sheet:         { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 12, maxHeight: '72%', shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.18, shadowRadius: 20, elevation: 28 },
  handle:        { width: 40, height: 4, backgroundColor: '#DDE0F0', borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
  sheetHeader:   { alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  sheetBadge:    { width: 34, height: 34, borderRadius: 10, backgroundColor: '#E0F7FA', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sheetTitle:    { flex: 1, fontSize: 15, color: '#1A237E' },
  divider:       { height: 1, backgroundColor: '#F0F2FF', marginBottom: 4 },
  option:        { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: '#F4F6FF', overflow: 'hidden', position: 'relative' },
  optionSel:     { backgroundColor: '#F0FDFF' },
  optionBar:     { position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2 },
  optionTxt:     { fontSize: 16, color: '#374151' },
  optionTxtSel:  { color: '#0097A7' },
  checkCircle:   { width: 26, height: 26, borderRadius: 13, backgroundColor: '#00BCD4', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
});

// ─── Registration Screen ──────────────────────────────────────────────────────
export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useLanguage();
  const btnScale = useRef(new Animated.Value(1)).current;

  const [role,       setRole]       = useState<AccountRole>('student');
  const [fullName,   setFullName]   = useState('');
  const [phone,      setPhone]      = useState('');
  const [department, setDepartment] = useState('');
  const [stage,      setStage]      = useState('');
  const [otpVisible, setOtpVisible] = useState(false);
  const [toastMsg,   setToastMsg]   = useState('');
  const [toastOn,    setToastOn]    = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const f400 = rtlFont(isRTL, '400')!;
  const f500 = rtlFont(isRTL, '500')!;
  const f600 = rtlFont(isRTL, '600')!;
  const f700 = rtlFont(isRTL, '700')!;
  const lh   = isRTL ? 30 : 22;
  const dir  = isRTL ? ('rtl' as const) : ('ltr' as const);
  const align = isRTL ? ('right' as const) : ('left' as const);
  const row  = isRTL ? 'row-reverse' : 'row';

  const isStudent = role === 'student';

  // Departments
  const departments: PickerItem[] = [
    { label: t('dentistry'),    value: 'dentistry' },
    { label: t('architecture'), value: 'architecture' },
    { label: t('civil'),        value: 'civil' },
  ];

  // Stages — Dentistry = 5, others = 4; hidden when not student
  const isDentistry = department === 'dentistry';
  const allStages: PickerItem[] = [
    { label: t('stage1'), value: 'stage1' },
    { label: t('stage2'), value: 'stage2' },
    { label: t('stage3'), value: 'stage3' },
    { label: t('stage4'), value: 'stage4' },
    { label: t('stage5'), value: 'stage5' },
  ];
  const stages = isDentistry ? allStages : allStages.slice(0, 4);

  const handleRoleChange = (r: AccountRole) => {
    setRole(r);
    if (r !== 'student') { setDepartment(''); setStage(''); }
  };
  const handleDeptChange = (val: string) => {
    if (val !== 'dentistry' && stage === 'stage5') setStage('');
    setDepartment(val);
  };

  const showToast = useCallback((msg: string) => {
    toastTimer.current && clearTimeout(toastTimer.current);
    setToastMsg(msg); setToastOn(true);
    toastTimer.current = setTimeout(() => setToastOn(false), 3200);
  }, []);

  const handleBack = () => router.back();

  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1,    useNativeDriver: true }).start();

  const handleRegister = () => {
    pressOut();
    if (!fullName.trim()) { showToast(isRTL ? 'ناوی تەواو پێویستە' : 'Full name is required.'); return; }
    if (!phone.trim())    { showToast(isRTL ? 'ژمارەی مۆبایل پێویستە' : 'Phone number is required.'); return; }
    if (isStudent && !department) { showToast(isRTL ? 'بەشی خوێندن هەڵبژێرە' : 'Please select a department.'); return; }
    if (isStudent && !stage)      { showToast(isRTL ? 'قۆناغ هەڵبژێرە' : 'Please select a stage.'); return; }
    Keyboard.dismiss();
    setOtpVisible(true);
  };

  const handleOtpSuccess = () => {
    setOtpVisible(false);
    setTimeout(() => showToast(`${t('otpSuccess')} — ${t('successMsg')}`), 350);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Full-screen royal blue gradient — same palette as welcome */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E', '#0A3080']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glow blobs */}
      <View style={s.blob1} />
      <View style={s.blob2} />

      {/* Toast */}
      <View style={{ position: 'absolute', top: topPad + 60, left: 0, right: 0, zIndex: 999 }} pointerEvents="none">
        <Toast message={toastMsg} visible={toastOn} />
      </View>

      {/* OTP Modal */}
      <OTPModal visible={otpVisible} phone={phone} isRTL={isRTL} onSuccess={handleOtpSuccess} onCancel={() => setOtpVisible(false)} />

      {/* ── Header ── */}
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        <View style={[s.headerRow, { flexDirection: row as any }]}>
          <TouchableOpacity onPress={handleBack} style={s.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} activeOpacity={0.75}>
            <Feather name={isRTL ? 'arrow-right' : 'arrow-left'} size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { textAlign: align, fontFamily: f700, lineHeight: isRTL ? 36 : 28, writingDirection: dir }]}>
            {t('createAccount')}
          </Text>
        </View>
      </View>

      {/* ── Scrollable form ── */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[s.scrollContent, { paddingBottom: botPad + 32 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ── Account Type ── */}
        <View style={s.glassSection}>
          <GlassLabel text={t('accountType')} font={f600} isRTL={isRTL} />
          <RoleSelector value={role} onChange={handleRoleChange} isRTL={isRTL} />
        </View>

        {/* ── Personal Details ── */}
        <View style={s.glassSection}>
          {/* Full Name */}
          <View style={s.field}>
            <GlassLabel text={t('fullName')} font={f600} isRTL={isRTL} />
            <GlassInput icon="user" value={fullName} onChange={setFullName}
              placeholder={t('fullNamePlaceholder')} isRTL={isRTL} />
          </View>

          {/* Phone */}
          <View style={[s.field, { marginBottom: isStudent ? 18 : 0 }]}>
            <GlassLabel text={t('phone')} font={f600} isRTL={isRTL} />
            <GlassInput icon="phone" value={phone} onChange={setPhone}
              placeholder={t('phonePlaceholder')} keyboard="phone-pad" isRTL={isRTL} capitalize="none" />
          </View>

          {/* Department + Stage — only for Students */}
          {isStudent && (
            <>
              <View style={s.field}>
                <GlassLabel text={t('department')} font={f600} isRTL={isRTL} />
                <CustomPicker value={department} placeholder={t('selectDepartment')}
                  items={departments} onSelect={handleDeptChange} isRTL={isRTL} icon="book-open" />
              </View>

              <View style={[s.field, { marginBottom: 0 }]}>
                <View style={{ flexDirection: row as any, alignItems: 'center', marginBottom: 8 }}>
                  <Text style={{ flex: 1, fontFamily: f600, fontSize: 12.5, color: 'rgba(255,255,255,0.65)', letterSpacing: 0.4,
                    textAlign: align }}>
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
            </>
          )}
        </View>

        {/* ── Register Button ── */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity onPressIn={pressIn} onPressOut={pressOut} onPress={handleRegister} activeOpacity={1}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.registerBtn}>
              <Feather name="user-check" size={19} color="#fff"
                style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} />
              <Text style={[s.registerBtnTxt, { fontFamily: f700, lineHeight: isRTL ? 34 : 26, writingDirection: dir }]}>
                {t('register')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Skip ── */}
        <TouchableOpacity style={s.skipBtn} onPress={handleBack} activeOpacity={0.6}>
          <Text style={[s.skipTxt, { fontFamily: f500, lineHeight: isRTL ? 30 : 22, writingDirection: dir }]}>
            {t('skip')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Blobs
  blob1: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: 'rgba(0,188,212,0.08)', top: -80, right: -100 },
  blob2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(26,35,126,0.35)', bottom: 60, left: -80 },

  // Header
  header:      { paddingHorizontal: 20, paddingBottom: 18 },
  headerRow:   { alignItems: 'center', gap: 14 },
  backBtn:     { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  headerTitle: { flex: 1, fontSize: 19, color: '#fff' },

  // Scroll
  scrollContent: { paddingHorizontal: 20, paddingTop: 8, gap: 16 },

  // Glass section card
  glassSection: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 20,
    // Web glass shimmer via shadow
    shadowColor: 'rgba(0,188,212,0.15)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 0,
  },

  field:       { marginBottom: 18 },

  // Stage 5 badge
  stage5Badge: { backgroundColor: 'rgba(0,188,212,0.18)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: 'rgba(0,188,212,0.4)' },

  // Buttons
  registerBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 18, paddingVertical: 18, shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 12 },
  registerBtnTxt: { color: '#fff', fontSize: 17, letterSpacing: 0.4 },
  skipBtn:        { alignItems: 'center', paddingVertical: 14 },
  skipTxt:        { fontSize: 15, color: 'rgba(255,255,255,0.42)' },
});
