import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage, Language } from '@/context/LanguageContext';
import colors from '@/constants/colors';

const { width, height } = Dimensions.get('window');

const LANGUAGES: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ku', label: 'Kurdish', native: 'کوردی' },
  { code: 'ar', label: 'Arabic', native: 'العربية' },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { setLanguage } = useLanguage();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const screenFade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 60,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 700,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
    Animated.timing(screenFade, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      router.push('/(tabs)/register');
    });
  };

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <Animated.View style={[styles.root, { opacity: screenFade }]}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0D1560', '#1A237E', '#1E3A8A', '#0D47A1']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.circle1]} />
      <View style={[styles.circle2]} />
      <View style={[styles.circle3]} />

      <Animated.View
        style={[
          styles.content,
          { paddingTop: topPad + 40, paddingBottom: botPad + 32 },
          { opacity: fadeAnim },
        ]}
      >
        {/* Logo */}
        <Animated.View style={[styles.logoWrapper, { transform: [{ scale: logoScale }] }]}>
          <LinearGradient
            colors={['#00BCD4', '#0097A7']}
            style={styles.logoGradient}
          >
            {/* Graduation cap SVG-style using Views */}
            <View style={styles.capTop} />
            <View style={styles.capBrim} />
            <View style={styles.capTassel} />
          </LinearGradient>
          <View style={styles.logoGlow} />
        </Animated.View>

        {/* App name */}
        <Animated.View style={[styles.titleBlock, { transform: [{ translateY: slideAnim }], opacity: fadeAnim }]}>
          <Text style={styles.appName}>AcademyStore</Text>
          <View style={styles.divider} />
        </Animated.View>

        {/* Welcome in three languages */}
        <Animated.View style={[styles.welcomeBlock, { transform: [{ translateY: slideAnim }], opacity: fadeAnim }]}>
          <Text style={styles.welcomeEn}>Welcome to AcademyStore</Text>
          <Text style={styles.welcomeKu}>بەخێربێیت بۆ ئەکادیمی ستۆر</Text>
          <Text style={styles.welcomeAr}>أهلاً بك في أكاديمي ستور</Text>
        </Animated.View>

        <View style={styles.spacer} />

        {/* Language selection label */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={styles.selectLabel}>Select your language</Text>

          {/* Language buttons */}
          <View style={styles.langRow}>
            {LANGUAGES.map((lang, idx) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.langButton,
                  idx === 1 && styles.langButtonCenter,
                ]}
                onPress={() => handleSelectLanguage(lang.code)}
                activeOpacity={0.75}
              >
                <LinearGradient
                  colors={
                    lang.code === 'en'
                      ? ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.10)']
                      : lang.code === 'ku'
                      ? ['rgba(0,188,212,0.85)', 'rgba(0,151,167,0.85)']
                      : ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.10)']
                  }
                  style={styles.langGradient}
                >
                  <Text
                    style={[
                      styles.langText,
                      lang.code === 'ku' && styles.langTextAccent,
                    ]}
                  >
                    {lang.native}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          {/* Footer */}
          <Text style={styles.footerText}>
            Premium Academic Shopping Experience
          </Text>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1A237E',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  // Decorative circles
  circle1: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(0,188,212,0.08)',
    top: -80,
    right: -100,
  },
  circle2: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: 100,
    left: -80,
  },
  circle3: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(0,188,212,0.06)',
    bottom: 200,
    right: -40,
  },
  // Logo
  logoWrapper: {
    width: 110,
    height: 110,
    borderRadius: 32,
    marginBottom: 28,
    shadowColor: '#00BCD4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGradient: {
    width: 110,
    height: 110,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoGlow: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 38,
    borderWidth: 1.5,
    borderColor: 'rgba(0,188,212,0.4)',
  },
  // Graduation cap icon (built with Views)
  capTop: {
    width: 54,
    height: 54,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    transform: [{ rotate: '45deg' }],
    marginBottom: -12,
  },
  capBrim: {
    width: 70,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 6,
    marginBottom: 4,
  },
  capTassel: {
    width: 4,
    height: 22,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 2,
    alignSelf: 'flex-end',
    marginRight: 16,
  },
  // Titles
  titleBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1.5,
    fontFamily: 'Inter_700Bold',
  },
  divider: {
    width: 48,
    height: 3,
    backgroundColor: '#00BCD4',
    borderRadius: 2,
    marginTop: 10,
  },
  // Welcome texts
  welcomeBlock: {
    alignItems: 'center',
    gap: 8,
  },
  welcomeEn: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.3,
  },
  welcomeKu: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.90)',
    fontFamily: 'NotoSansArabic_500Medium',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  welcomeAr: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  spacer: {
    flex: 1,
  },
  // Select label
  selectLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontFamily: 'Inter_500Medium',
  },
  // Language buttons
  langRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 36,
  },
  langButton: {
    flex: 1,
    borderRadius: 50,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  langButtonCenter: {
    borderColor: '#00BCD4',
    shadowColor: '#00BCD4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  langGradient: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  langTextAccent: {
    color: '#FFFFFF',
    fontFamily: 'NotoSansArabic_500Medium',
    fontSize: 16,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.30)',
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    letterSpacing: 0.5,
  },
});
