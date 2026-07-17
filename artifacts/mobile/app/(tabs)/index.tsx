import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage, Language } from '@/context/LanguageContext';
import colors from '@/constants/colors';

const { width } = Dimensions.get('window');

type LangOption = { code: Language; native: string };

const LANG_OPTIONS: LangOption[] = [
  { code: 'en', native: 'English' },
  { code: 'ku', native: 'کوردی' },
  { code: 'ar', native: 'العربية' },
];

const GREETINGS = [
  { text: 'Welcome to AcademyStore', lang: 'en' },
  { text: 'بەخێربێیت بۆ ئەکادیمی ستۆر', lang: 'ku' },
  { text: 'أهلاً بك في أكاديمي ستور', lang: 'ar' },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { setLanguage } = useLanguage();

  // Entrance animations
  const entranceFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.78)).current;
  const slideUp = useRef(new Animated.Value(36)).current;
  const screenFade = useRef(new Animated.Value(1)).current;

  // Greeting carousel
  const [greetingIdx, setGreetingIdx] = useState(0);
  const greetingOpacity = useRef(new Animated.Value(1)).current;
  const greetingSlide = useRef(new Animated.Value(0)).current;

  // Language button press scales
  const btnScales = useRef(LANG_OPTIONS.map(() => new Animated.Value(1))).current;
  const [selectedLang, setSelectedLang] = useState<Language | null>(null);

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.timing(entranceFade, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(logoScale, { toValue: 1, tension: 55, friction: 7, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 700, delay: 180, useNativeDriver: true }),
    ]).start();
  }, []);

  // Reset screenFade every time this screen comes back into focus (e.g. returning from register)
  useFocusEffect(
    useCallback(() => {
      screenFade.setValue(1);
    }, [])
  );

  // Greeting carousel — fade+slide every 2.5s
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(greetingOpacity, { toValue: 0, duration: 320, useNativeDriver: true }),
        Animated.timing(greetingSlide, { toValue: -10, duration: 320, useNativeDriver: true }),
      ]).start(() => {
        setGreetingIdx((prev) => (prev + 1) % GREETINGS.length);
        greetingSlide.setValue(12);
        Animated.parallel([
          Animated.timing(greetingOpacity, { toValue: 1, duration: 380, useNativeDriver: true }),
          Animated.timing(greetingSlide, { toValue: 0, duration: 380, useNativeDriver: true }),
        ]).start();
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const handlePressIn = (idx: number) => {
    Animated.spring(btnScales[idx], { toValue: 0.94, useNativeDriver: true, speed: 40 }).start();
  };
  const handlePressOut = (idx: number) => {
    Animated.spring(btnScales[idx], { toValue: 1, useNativeDriver: true, speed: 20 }).start();
  };

  const handleSelectLanguage = (lang: Language) => {
    setSelectedLang(lang);
    setLanguage(lang);
    Animated.timing(screenFade, { toValue: 0, duration: 380, useNativeDriver: true }).start(() => {
      router.push('/(tabs)/register');
    });
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const greeting = GREETINGS[greetingIdx];
  const isRTLGreeting = greeting.lang === 'ku' || greeting.lang === 'ar';

  return (
    <Animated.View style={[styles.root, { opacity: screenFade }]}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E', '#0A3080']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glow blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />
      <View style={styles.blob3} />

      <Animated.View
        style={[
          styles.content,
          { paddingTop: topPad + 36, paddingBottom: botPad + 28 },
          { opacity: entranceFade },
        ]}
      >
        {/* ── Logo ── */}
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
          {/* Outer glow ring */}
          <View style={styles.logoGlowOuter} />
          {/* Inner glow ring */}
          <View style={styles.logoGlowInner} />
          <Image
            source={require('@/assets/images/logo.jpg')}
            style={styles.logoImage}
            resizeMode="cover"
          />
        </Animated.View>

        {/* ── Animated greeting ── */}
        <Animated.View
          style={[
            styles.greetingBlock,
            {
              opacity: greetingOpacity,
              transform: [{ translateY: greetingSlide }],
            },
          ]}
        >
          <Text
            style={[
              styles.greetingText,
              isRTLGreeting && styles.greetingRTL,
            ]}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            {greeting.text}
          </Text>

          {/* Dot indicators */}
          <View style={styles.dots}>
            {GREETINGS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === greetingIdx && styles.dotActive]}
              />
            ))}
          </View>
        </Animated.View>

        <View style={styles.spacer} />

        {/* ── Language selection ── */}
        <Animated.View
          style={[
            styles.langSection,
            { opacity: entranceFade, transform: [{ translateY: slideUp }] },
          ]}
        >
          <Text style={styles.selectLabel}>SELECT YOUR LANGUAGE</Text>

          <View style={styles.langRow}>
            {LANG_OPTIONS.map((opt, idx) => {
              const isActive = selectedLang === opt.code;
              return (
                <Animated.View
                  key={opt.code}
                  style={[styles.langBtnWrapper, { transform: [{ scale: btnScales[idx] }] }]}
                >
                  <TouchableOpacity
                    style={styles.langBtnTouch}
                    onPressIn={() => handlePressIn(idx)}
                    onPressOut={() => handlePressOut(idx)}
                    onPress={() => handleSelectLanguage(opt.code)}
                    activeOpacity={1}
                  >
                    {/* Glassmorphism pill */}
                    <View style={[styles.langPill, isActive && styles.langPillActive]}>
                      {/* Active gradient fill */}
                      {isActive && (
                        <LinearGradient
                          colors={['#00BCD4', '#0097A7']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={StyleSheet.absoluteFill}
                        />
                      )}
                      <Text
                        style={[
                          styles.langText,
                          isActive && styles.langTextActive,
                        ]}
                      >
                        {opt.native}
                      </Text>
                    </View>
                    {/* Active outer glow */}
                    {isActive && <View style={styles.activePillGlow} />}
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          <Text style={styles.footerText}>Premium Academic Shopping Experience</Text>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const LOGO_SIZE = 148;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D1560',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 28,
  },

  // Ambient blobs
  blob1: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(0,188,212,0.07)',
    top: -130,
    right: -140,
  },
  blob2: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(26,35,126,0.5)',
    bottom: 80,
    left: -100,
  },
  blob3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(0,188,212,0.05)',
    bottom: 220,
    right: -50,
  },

  // Logo
  logoContainer: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
  },
  logoGlowOuter: {
    position: 'absolute',
    width: LOGO_SIZE + 28,
    height: LOGO_SIZE + 28,
    borderRadius: (LOGO_SIZE + 28) / 2,
    backgroundColor: 'rgba(30,64,175,0.30)',
  },
  logoGlowInner: {
    position: 'absolute',
    width: LOGO_SIZE + 10,
    height: LOGO_SIZE + 10,
    borderRadius: (LOGO_SIZE + 10) / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0,188,212,0.35)',
    backgroundColor: 'rgba(0,188,212,0.06)',
  },
  logoImage: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    borderWidth: 2.5,
    borderColor: 'rgba(0,188,212,0.45)',
  },

  // Greeting carousel
  greetingBlock: {
    alignItems: 'center',
    minHeight: 72,
    paddingHorizontal: 12,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    lineHeight: 32,
    letterSpacing: 0.3,
  },
  greetingRTL: {
    fontFamily: 'Vazirmatn_600SemiBold',
    writingDirection: 'rtl',
    fontSize: 21,
    lineHeight: 38,
  },
  dots: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 14,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dotActive: {
    width: 20,
    backgroundColor: '#00BCD4',
  },

  spacer: { flex: 1 },

  // Language section
  langSection: {
    width: '100%',
    alignItems: 'center',
  },
  selectLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    fontFamily: 'Inter_500Medium',
    marginBottom: 18,
  },
  langRow: {
    flexDirection: 'row',
    gap: 11,
    marginBottom: 32,
    width: '100%',
  },
  langBtnWrapper: {
    flex: 1,
  },
  langBtnTouch: {
    borderRadius: 50,
  },
  langPill: {
    borderRadius: 50,
    paddingVertical: 15,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    // Glassmorphism base
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  langPillActive: {
    borderColor: '#00BCD4',
    backgroundColor: 'transparent',
  },
  langText: {
    color: 'rgba(255,255,255,0.80)',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.2,
  },
  langTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  activePillGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 54,
    borderWidth: 1,
    borderColor: 'rgba(0,188,212,0.55)',
  },

  footerText: {
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.28)',
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
  },
});
