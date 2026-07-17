import React, { useState, useRef, useEffect } from 'react';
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
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { useLanguage } from '@/context/LanguageContext';
import colors from '@/constants/colors';

type PickerItem = { label: string; value: string };

function rtlFont(isRTL: boolean, weight: '400' | '500' | '600' | '700' = '400') {
  if (!isRTL) {
    return { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold', '700': 'Inter_700Bold' }[weight];
  }
  return { '400': 'Vazirmatn_400Regular', '500': 'Vazirmatn_500Medium', '600': 'Vazirmatn_600SemiBold', '700': 'Vazirmatn_700Bold' }[weight];
}

// ─── Premium Custom Picker ────────────────────────────────────────────────────
function CustomPicker({
  value,
  placeholder,
  items,
  onSelect,
  isRTL,
  icon,
}: {
  value: string;
  placeholder: string;
  items: PickerItem[];
  onSelect: (val: string) => void;
  isRTL: boolean;
  icon: string;
}) {
  const [visible, setVisible] = useState(false);
  const sheetAnim  = useRef(new Animated.Value(0)).current;   // 0→1 scale-in
  const overlayAnim = useRef(new Animated.Value(0)).current;  // overlay opacity

  const selected   = items.find((i) => i.value === value);
  const hasValue   = !!selected;
  const tf400 = rtlFont(isRTL, '400')!;
  const tf600 = rtlFont(isRTL, '600')!;
  const dir   = isRTL ? 'row-reverse' : 'row';
  const align = isRTL ? ('right' as const) : ('left' as const);
  const lineH = isRTL ? 30 : 22;

  const openSheet = () => {
    setVisible(true);
    sheetAnim.setValue(0);
    overlayAnim.setValue(0);
    Animated.parallel([
      Animated.spring(sheetAnim, { toValue: 1, tension: 65, friction: 10, useNativeDriver: true }),
      Animated.timing(overlayAnim, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  };

  const closeSheet = (cb?: () => void) => {
    Animated.parallel([
      Animated.timing(sheetAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(overlayAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start(() => {
      setVisible(false);
      cb?.();
    });
  };

  const handleSelect = (val: string) => {
    closeSheet(() => onSelect(val));
  };

  const sheetTranslate = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [300, 0],
  });

  return (
    <>
      {/* ── Trigger ── */}
      <TouchableOpacity
        style={[
          styles.trigger,
          { flexDirection: dir },
          hasValue && styles.triggerActive,
        ]}
        onPress={openSheet}
        activeOpacity={0.82}
      >
        <View style={[styles.triggerIconWrap, hasValue && styles.triggerIconWrapActive]}>
          <Feather name={icon as any} size={16} color={hasValue ? '#00BCD4' : colors.light.primary} />
        </View>
        <Text
          style={[
            styles.triggerText,
            !hasValue && styles.triggerPlaceholder,
            { flex: 1, textAlign: align, fontFamily: tf400, lineHeight: lineH, marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 },
          ]}
          numberOfLines={1}
        >
          {hasValue ? selected!.label : placeholder}
        </Text>
        <Animated.View style={{ transform: [{ rotate: visible ? '180deg' : '0deg' }] }}>
          <Feather name="chevron-down" size={17} color={hasValue ? '#00BCD4' : colors.light.mutedForeground} />
        </Animated.View>
      </TouchableOpacity>

      {/* ── Bottom Sheet Modal ── */}
      <Modal visible={visible} transparent statusBarTranslucent onRequestClose={() => closeSheet()}>
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => closeSheet()} />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            { transform: [{ translateY: sheetTranslate }] },
          ]}
        >
          {/* Handle bar */}
          <View style={styles.sheetHandle} />

          {/* Header row */}
          <View style={[styles.sheetHeader, { flexDirection: dir }]}>
            <View style={styles.sheetIconBadge}>
              <Feather name={icon as any} size={15} color="#00BCD4" />
            </View>
            <Text style={[styles.sheetTitle, { fontFamily: tf600, textAlign: align, lineHeight: isRTL ? 32 : 24, marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0 }]}>
              {placeholder}
            </Text>
          </View>

          <View style={styles.sheetDivider} />

          {/* Options list */}
          <FlatList
            data={items}
            keyExtractor={(item) => item.value}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              const isSelected = item.value === value;
              return (
                <TouchableOpacity
                  style={[styles.option, { flexDirection: dir }, isSelected && styles.optionSelected]}
                  onPress={() => handleSelect(item.value)}
                  activeOpacity={0.75}
                >
                  {/* Left/right color bar */}
                  {isSelected && (
                    <LinearGradient
                      colors={['#00BCD4', '#0097A7']}
                      style={[styles.optionBar, isRTL ? { right: 0, left: undefined } : { left: 0 }]}
                    />
                  )}

                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                      {
                        flex: 1,
                        textAlign: align,
                        fontFamily: isSelected ? tf600 : tf400,
                        lineHeight: isRTL ? 32 : 24,
                        paddingLeft: isRTL ? 0 : (isSelected ? 20 : 24),
                        paddingRight: isRTL ? (isSelected ? 20 : 24) : 0,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>

                  {isSelected && (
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

  const btnScale  = useRef(new Animated.Value(1)).current;
  const screenFade = useRef(new Animated.Value(1)).current;

  const [fullName,   setFullName]   = useState('');
  const [phone,      setPhone]      = useState('');
  const [department, setDepartment] = useState('');
  const [stage,      setStage]      = useState('');
  const [idImage,    setIdImage]    = useState<string | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  // Font helpers
  const f400 = rtlFont(isRTL, '400')!;
  const f500 = rtlFont(isRTL, '500')!;
  const f600 = rtlFont(isRTL, '600')!;
  const f700 = rtlFont(isRTL, '700')!;
  const lh   = isRTL ? 30 : 22;
  const dir  = isRTL ? ('rtl' as const) : ('ltr' as const);
  const align = isRTL ? ('right' as const) : ('left' as const);
  const row  = isRTL ? 'row-reverse' : 'row';

  // ── Departments (3 only) ──
  const departments: PickerItem[] = [
    { label: t('dentistry'),    value: 'dentistry' },
    { label: t('architecture'), value: 'architecture' },
    { label: t('civil'),        value: 'civil' },
  ];

  // ── Stage logic: default 4 stages; Dentistry unlocks Stage 5 ──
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

  // ── Navigation ──
  const handleBack = () => {
    Animated.timing(screenFade, { toValue: 0, duration: 300, useNativeDriver: true })
      .start(() => router.back());
  };

  // ── Image picker ──
  const handleUploadId = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]) setIdImage(result.assets[0].uri);
  };

  // ── Register button ──
  const pressIn  = () => Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(btnScale, { toValue: 1,    useNativeDriver: true }).start();
  const handleRegister = () => { pressOut(); Alert.alert('Success!', 'Registration complete. Welcome to AcademyStore!'); };

  return (
    <Animated.View style={[styles.root, { opacity: screenFade }]}>

      {/* ══ Header ══ */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E']}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <View style={[styles.headerRow, { flexDirection: row }]}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backBtn}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            activeOpacity={0.75}
          >
            <Feather name={isRTL ? 'arrow-right' : 'arrow-left'} size={20} color="#fff" />
          </TouchableOpacity>

          <Text
            style={[
              styles.headerTitle,
              { textAlign: align, fontFamily: f700, lineHeight: isRTL ? 36 : 28, writingDirection: dir },
            ]}
          >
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
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>
              {t('fullName')}
            </Text>
            <View style={[styles.inputRow, { flexDirection: row }]}>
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
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>
              {t('phone')}
            </Text>
            <View style={[styles.inputRow, { flexDirection: row }]}>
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
            <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir }]}>
              {t('department')}
            </Text>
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
            <View style={[{ flexDirection: row, alignItems: 'center', marginBottom: 8 }]}>
              <Text style={[styles.label, { textAlign: align, fontFamily: f600, lineHeight: lh, writingDirection: dir, marginBottom: 0, flex: 1 }]}>
                {t('stage')}
              </Text>
              {isDentistry && (
                <View style={styles.stage5Badge}>
                  <Text style={styles.stage5BadgeText}>+5</Text>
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
          <View style={[styles.uploadHeader, { flexDirection: row }]}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} style={styles.uploadBadge}>
              <Feather name="shield" size={17} color="#fff" />
            </LinearGradient>
            <View style={{ flex: 1, marginLeft: isRTL ? 0 : 12, marginRight: isRTL ? 12 : 0 }}>
              <Text style={[styles.uploadTitle, { textAlign: align, fontFamily: f700, lineHeight: isRTL ? 32 : 24, writingDirection: dir }]}>
                {t('uploadId')}
              </Text>
              <Text style={[styles.uploadSub, { textAlign: align, fontFamily: f400, lineHeight: isRTL ? 26 : 19, writingDirection: dir }]}>
                {t('uploadIdSub')}
              </Text>
            </View>
          </View>

          <TouchableOpacity onPress={handleUploadId} activeOpacity={0.8} style={styles.dashedZone}>
            {idImage ? (
              <>
                <View style={styles.uploadedRing}>
                  <Feather name="check-circle" size={34} color={colors.light.accent} />
                </View>
                <Text style={[styles.uploadedText, { fontFamily: f700 }]}>ID Card Uploaded ✓</Text>
                <Text style={[styles.uploadChangeTxt, { fontFamily: f400 }]}>{t('changeFile')}</Text>
              </>
            ) : (
              <>
                <View style={styles.uploadIconRing}>
                  <Feather name="upload-cloud" size={30} color={colors.light.primary} />
                </View>
                <Text style={[styles.uploadTapTxt, { fontFamily: f600, lineHeight: isRTL ? 30 : 22, writingDirection: dir }]}>
                  {t('tapToUpload')}
                </Text>
                <View style={styles.discountBadge}>
                  <Text style={[styles.discountTxt, { fontFamily: f700 }]}>5% Lifetime Discount</Text>
                </View>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Register Button ── */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity onPressIn={pressIn} onPressOut={pressOut} onPress={handleRegister} activeOpacity={1}>
            <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.registerBtn}>
              <Feather name="user-check" size={19} color="#fff" style={{ marginRight: isRTL ? 0 : 10, marginLeft: isRTL ? 10 : 0 }} />
              <Text style={[styles.registerBtnTxt, { fontFamily: f700, lineHeight: isRTL ? 34 : 26, writingDirection: dir }]}>
                {t('register')}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Skip Button ── */}
        <TouchableOpacity style={styles.skipBtn} onPress={handleBack} activeOpacity={0.6}>
          <Text style={[styles.skipTxt, { fontFamily: f500, lineHeight: isRTL ? 30 : 22, writingDirection: dir }]}>
            {t('skip')}
          </Text>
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
  stage5BadgeText: { fontSize: 11, color: '#0097A7', fontFamily: 'Inter_700Bold', fontWeight: '700' },

  // ── Premium Picker Trigger ──
  trigger: {
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8EAF6',
    paddingVertical: 13,
    paddingHorizontal: 14,
    minHeight: 52,
    gap: 0,
  },
  triggerActive: {
    borderColor: '#00BCD4',
    backgroundColor: '#F0FDFF',
    shadowColor: '#00BCD4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  triggerIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#E8EAF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerIconWrapActive: {
    backgroundColor: '#E0F7FA',
  },
  triggerText: {
    fontSize: 15,
    color: colors.light.foreground,
  },
  triggerPlaceholder: {
    color: colors.light.mutedForeground,
  },

  // ── Bottom sheet ──
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,12,46,0.55)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    paddingTop: 12,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#DDE0F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 18,
  },
  sheetHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
    gap: 0,
  },
  sheetIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sheetTitle: {
    flex: 1,
    fontSize: 15,
    color: colors.light.primary,
  },
  sheetDivider: {
    height: 1,
    backgroundColor: '#F0F2FF',
    marginHorizontal: 0,
    marginBottom: 4,
  },

  // ── Option rows ──
  option: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#F4F6FF',
    overflow: 'hidden',
  },
  optionSelected: {
    backgroundColor: '#F0FDFF',
  },
  optionBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 4,
    borderRadius: 2,
  },
  optionText: {
    fontSize: 16,
    color: '#374151',
  },
  optionTextSelected: {
    color: '#0097A7',
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#00BCD4',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // Upload card
  uploadCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, shadowColor: '#1A237E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4 },
  uploadHeader: { alignItems: 'flex-start', marginBottom: 16 },
  uploadBadge: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  uploadTitle: { fontSize: 15, color: colors.light.primary },
  uploadSub: { fontSize: 12, color: colors.light.accent, marginTop: 4 },
  dashedZone: { borderWidth: 2, borderColor: '#C7DFFB', borderStyle: 'dashed', borderRadius: 16, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', backgroundColor: '#F8FBFF', gap: 10 },
  uploadIconRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E8EAF6', alignItems: 'center', justifyContent: 'center' },
  uploadTapTxt: { fontSize: 14, color: colors.light.primary, textAlign: 'center' },
  discountBadge: { backgroundColor: '#E0F7FA', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, borderWidth: 1, borderColor: '#B2EBF2' },
  discountTxt: { fontSize: 12, color: '#0097A7', letterSpacing: 0.3 },
  uploadedRing: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E0F7FA', alignItems: 'center', justifyContent: 'center' },
  uploadedText: { fontSize: 14, color: colors.light.accent },
  uploadChangeTxt: { fontSize: 12, color: colors.light.mutedForeground },

  // Register / Skip
  registerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 16, paddingVertical: 17, shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.40, shadowRadius: 14, elevation: 10 },
  registerBtnTxt: { color: '#FFFFFF', fontSize: 17, letterSpacing: 0.4 },
  skipBtn: { alignItems: 'center', paddingVertical: 14 },
  skipTxt: { fontSize: 15, color: colors.light.mutedForeground },
});
