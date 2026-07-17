import React, { useState, useRef } from 'react';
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

function CustomPicker({
  value,
  placeholder,
  items,
  onSelect,
  isRTL,
}: {
  value: string;
  placeholder: string;
  items: PickerItem[];
  onSelect: (val: string) => void;
  isRTL: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const selected = items.find((i) => i.value === value);

  return (
    <>
      <TouchableOpacity
        style={[styles.pickerTrigger, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.pickerTriggerText,
            !selected && styles.pickerPlaceholder,
            { textAlign: isRTL ? 'right' : 'left', flex: 1 },
          ]}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <Feather name="chevron-down" size={18} color={colors.light.mutedForeground} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setVisible(false)}>
          <View style={styles.pickerModal}>
            <View style={styles.pickerHandle} />
            <FlatList
              data={items}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.pickerItem,
                    item.value === value && styles.pickerItemSelected,
                    { flexDirection: isRTL ? 'row-reverse' : 'row' },
                  ]}
                  onPress={() => {
                    onSelect(item.value);
                    setVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerItemText,
                      item.value === value && styles.pickerItemTextSelected,
                      { textAlign: isRTL ? 'right' : 'left', flex: 1 },
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.value === value && (
                    <Feather name="check" size={18} color={colors.light.accent} />
                  )}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { t, isRTL, language } = useLanguage();
  const btnScale = useRef(new Animated.Value(1)).current;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [stage, setStage] = useState('');
  const [idImage, setIdImage] = useState<string | null>(null);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const departments: PickerItem[] = [
    { label: t('dentistry'), value: 'dentistry' },
    { label: t('civil'), value: 'civil' },
    { label: t('architecture'), value: 'architecture' },
    { label: t('pharmacy'), value: 'pharmacy' },
    { label: t('medicine'), value: 'medicine' },
  ];

  const stages: PickerItem[] = [
    { label: t('stage1'), value: 'stage1' },
    { label: t('stage2'), value: 'stage2' },
    { label: t('stage3'), value: 'stage3' },
    { label: t('stage4'), value: 'stage4' },
    { label: t('stage5'), value: 'stage5' },
  ];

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
    if (!result.canceled && result.assets[0]) {
      setIdImage(result.assets[0].uri);
    }
  };

  const pressIn = () =>
    Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(btnScale, { toValue: 1, useNativeDriver: true }).start();

  const handleRegister = () => {
    pressOut();
    // Navigate to main app (placeholder for next step)
    Alert.alert('Success!', 'Registration complete. Welcome to AcademyStore!');
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <LinearGradient
        colors={['#0D1560', '#1A237E']}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <View style={[styles.headerInner, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Feather
              name={isRTL ? 'arrow-right' : 'arrow-left'}
              size={22}
              color="#fff"
            />
          </TouchableOpacity>
          <View style={styles.headerTitleBlock}>
            <Text style={[styles.headerTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('createAccount')}
            </Text>
            <Text style={[styles.headerSubtitle, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('joinAcademy')}
            </Text>
          </View>
          {/* Step indicator */}
          <View style={styles.stepBadge}>
            <Text style={styles.stepText}>1/1</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: botPad + 24 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form card */}
        <View style={styles.card}>
          {/* Full Name */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('fullName')}
            </Text>
            <View style={[styles.inputWrapper, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Feather name="user" size={17} color={colors.light.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
                placeholder={t('fullNamePlaceholder')}
                placeholderTextColor={colors.light.mutedForeground}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Phone */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('phone')}
            </Text>
            <View style={[styles.inputWrapper, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              <Feather name="phone" size={17} color={colors.light.primary} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { textAlign: isRTL ? 'right' : 'left' }]}
                placeholder={t('phonePlaceholder')}
                placeholderTextColor={colors.light.mutedForeground}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Department */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('department')}
            </Text>
            <View style={styles.pickerWrapper}>
              <Feather
                name="book-open"
                size={17}
                color={colors.light.primary}
                style={[styles.pickerIcon, isRTL ? { right: 14, left: undefined } : {}]}
              />
              <CustomPicker
                value={department}
                placeholder={t('selectDepartment')}
                items={departments}
                onSelect={setDepartment}
                isRTL={isRTL}
              />
            </View>
          </View>

          {/* Stage */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('stage')}
            </Text>
            <View style={styles.pickerWrapper}>
              <Feather
                name="layers"
                size={17}
                color={colors.light.primary}
                style={[styles.pickerIcon, isRTL ? { right: 14, left: undefined } : {}]}
              />
              <CustomPicker
                value={stage}
                placeholder={t('selectStage')}
                items={stages}
                onSelect={setStage}
                isRTL={isRTL}
              />
            </View>
          </View>
        </View>

        {/* Student ID Upload Card */}
        <View style={styles.uploadCard}>
          <View style={[styles.uploadHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <LinearGradient
              colors={['#00BCD4', '#0097A7']}
              style={styles.uploadIconBadge}
            >
              <Feather name="shield" size={18} color="#fff" />
            </LinearGradient>
            <View style={[styles.uploadHeaderText, { marginLeft: isRTL ? 0 : 12, marginRight: isRTL ? 12 : 0 }]}>
              <Text style={[styles.uploadTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('uploadId')}
              </Text>
              <Text style={[styles.uploadSubtitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('uploadIdSub')}
              </Text>
            </View>
          </View>

          <TouchableOpacity onPress={handleUploadId} activeOpacity={0.8} style={styles.uploadZone}>
            <View style={styles.uploadDashed}>
              {idImage ? (
                <>
                  <View style={styles.uploadedIndicator}>
                    <Feather name="check-circle" size={36} color={colors.light.accent} />
                  </View>
                  <Text style={styles.uploadedText}>ID Card Uploaded</Text>
                  <Text style={styles.uploadChangeText}>{t('changeFile')}</Text>
                </>
              ) : (
                <>
                  <View style={styles.uploadIconRing}>
                    <Feather name="upload-cloud" size={32} color={colors.light.primary} />
                  </View>
                  <Text style={[styles.uploadTapText, { textAlign: 'center' }]}>
                    {t('tapToUpload')}
                  </Text>
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>5% Lifetime Discount</Text>
                  </View>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Register Button */}
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <TouchableOpacity
            onPressIn={pressIn}
            onPressOut={pressOut}
            onPress={handleRegister}
            activeOpacity={1}
          >
            <LinearGradient
              colors={['#00BCD4', '#0097A7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.registerBtn}
            >
              <Feather name="user-check" size={20} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.registerBtnText}>{t('register')}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Skip Button */}
        <TouchableOpacity style={styles.skipBtn} activeOpacity={0.6}>
          <Text style={styles.skipText}>{t('skip')}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F4F6FF',
  },
  // Header
  header: {
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  headerInner: {
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBlock: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  stepBadge: {
    backgroundColor: 'rgba(0,188,212,0.3)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,188,212,0.5)',
  },
  stepText: {
    color: '#00BCD4',
    fontSize: 13,
    fontWeight: '700',
    fontFamily: 'Inter_600SemiBold',
  },
  // Scroll
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  // Form card
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 4,
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.light.primary,
    marginBottom: 8,
    letterSpacing: 0.3,
    fontFamily: 'Inter_600SemiBold',
  },
  inputWrapper: {
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8EAF6',
    overflow: 'hidden',
  },
  inputIcon: {
    marginHorizontal: 14,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingRight: 14,
    fontSize: 15,
    color: colors.light.foreground,
    fontFamily: 'Inter_400Regular',
  },
  // Picker
  pickerWrapper: {
    position: 'relative',
  },
  pickerIcon: {
    position: 'absolute',
    left: 14,
    top: 0,
    bottom: 0,
    zIndex: 1,
    textAlignVertical: 'center',
    lineHeight: 50,
  },
  pickerTrigger: {
    alignItems: 'center',
    backgroundColor: '#F4F6FF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E8EAF6',
    paddingVertical: 14,
    paddingLeft: 44,
    paddingRight: 16,
    minHeight: 50,
  },
  pickerTriggerText: {
    fontSize: 15,
    color: colors.light.foreground,
    fontFamily: 'Inter_400Regular',
  },
  pickerPlaceholder: {
    color: colors.light.mutedForeground,
  },
  // Picker modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingBottom: 40,
    maxHeight: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 20,
  },
  pickerHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  pickerItem: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  pickerItemSelected: {
    backgroundColor: '#F0F9FF',
  },
  pickerItemText: {
    fontSize: 16,
    color: colors.light.foreground,
    fontFamily: 'Inter_400Regular',
  },
  pickerItemTextSelected: {
    color: colors.light.accent,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  // Upload card
  uploadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#1A237E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  uploadHeader: {
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 0,
  },
  uploadIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  uploadHeaderText: {
    flex: 1,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.light.primary,
    fontFamily: 'Inter_700Bold',
  },
  uploadSubtitle: {
    fontSize: 12,
    color: colors.light.accent,
    marginTop: 3,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  uploadZone: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  uploadDashed: {
    borderWidth: 2,
    borderColor: '#D1E8FA',
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    backgroundColor: '#F8FBFF',
    gap: 10,
  },
  uploadIconRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E8EAF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTapText: {
    fontSize: 14,
    color: colors.light.primary,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  discountBadge: {
    backgroundColor: '#E0F7FA',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#B2EBF2',
  },
  discountText: {
    fontSize: 12,
    color: '#0097A7',
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.3,
  },
  uploadedIndicator: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadedText: {
    fontSize: 14,
    color: colors.light.accent,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  uploadChangeText: {
    fontSize: 12,
    color: colors.light.mutedForeground,
    fontFamily: 'Inter_400Regular',
  },
  // Buttons
  registerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    paddingVertical: 17,
    shadowColor: '#00BCD4',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 10,
  },
  registerBtnText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.4,
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 14,
  },
  skipText: {
    fontSize: 15,
    color: colors.light.mutedForeground,
    fontFamily: 'Inter_500Medium',
    fontWeight: '500',
  },
});
