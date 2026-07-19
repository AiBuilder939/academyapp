import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Animated, Dimensions, Platform, StatusBar, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: W } = Dimensions.get('window');
const CARD_W = (W - 52) / 2; // 2 cols, 20px side-pad each side, 12px gap

// ─── Data ──────────────────────────────────────────────────────────────────────

const DEPT_MAP: Record<string, string> = {
  dentistry: 'پزیشکی ددان',
  civil: 'شارستانی',
  architecture: 'تەلارسازی',
};

const BANNERS = [
  {
    id: '1', emoji: '🔥',
    title: 'داشکاندنی تایبەت بۆ بەشەکەی تۆ!',
    sub: '٣٠٪ لێخۆشبوون بۆ ئامرازە ئەندازیاری و پزیشکییەکان',
    pill: '٣٠٪ داشکاندن',
    grad: ['#0A1F6E', '#00696E', '#004D4D'] as [string, string, string],
    accent: '#4DD0E1',
  },
  {
    id: '2', emoji: '📚',
    title: 'کتێبە نوێیەکان گەیشتن!',
    sub: 'ئەناتۆمی، جراحی، ئەندازیاری — بەهای تایبەت بۆ خوێندکار',
    pill: 'نوێ',
    grad: ['#1A237E', '#4A148C', '#6A1B9A'] as [string, string, string],
    accent: '#CE93D8',
  },
  {
    id: '3', emoji: '💻',
    title: 'تەکنەلۆژیای ئەکادیمی',
    sub: 'لاپتۆپ و تابلێت بۆ خوێندکار — بەهای بازاڕ',
    pill: 'ئەستا ببینە',
    grad: ['#004D40', '#006064', '#00796B'] as [string, string, string],
    accent: '#80CBC4',
  },
];

const CATEGORIES = [
  { id: 'all',   label: '🏪 هەمووی' },
  { id: 'books', label: '📚 کتێب' },
  { id: 'tools', label: '📐 ئامراز' },
  { id: 'tech',  label: '💻 تەکنەلۆژیا' },
];

type Product = {
  id: string; emoji: string; title: string; subtitle: string;
  price: string; rating: number; reviews: number; cat: string; badge?: string;
};

const PRODUCTS: Product[] = [
  { id: '1', emoji: '📖', title: 'ئەناتۆمی کلینیکی سنیل', subtitle: 'جلد ١ + ٢', price: '15,000 د.ع', rating: 4.9, reviews: 128, cat: 'books', badge: 'بەناوبانگ' },
  { id: '2', emoji: '🩺', title: 'جراحی عامة — ڕێنمایی', subtitle: 'ئیلۆسترەیتید', price: '22,000 د.ع', rating: 4.8, reviews: 89, cat: 'books' },
  { id: '3', emoji: '📐', title: 'سێتی ئەندازیارییە تەواوەکان', subtitle: 'ستایلر پرۆ', price: '8,500 د.ع', rating: 4.7, reviews: 214, cat: 'tools', badge: 'پەسەندکراو' },
  { id: '4', emoji: '🔬', title: 'مایکرۆسکۆپ دیجیتاڵ', subtitle: '1080p HD — LED', price: '85,000 د.ع', rating: 4.6, reviews: 47, cat: 'tools' },
  { id: '5', emoji: '💻', title: 'Dell XPS 13 ئەکادیمی', subtitle: 'Intel i7 / 16GB RAM', price: '1,250,000 د.ع', rating: 4.9, reviews: 63, cat: 'tech', badge: 'پێشنیاز' },
  { id: '6', emoji: '✏️', title: 'قەلەمی Apple iPad Pro', subtitle: 'نەوبەری دووەم', price: '180,000 د.ع', rating: 4.8, reviews: 91, cat: 'tech' },
  { id: '7', emoji: '📋', title: 'کۆرتکراوەی ئەناتۆمی', subtitle: 'چاپی رەنگاوی PDF', price: '5,000 د.ع', rating: 4.5, reviews: 302, cat: 'books' },
  { id: '8', emoji: '📏', title: 'تەختەی رسم ئەندازیارە', subtitle: 'A2 — پرۆفیشناڵ', price: '35,000 د.ع', rating: 4.7, reviews: 76, cat: 'tools' },
];

// ─── Pulsing Badge ─────────────────────────────────────────────────────────────
function PulsingBadge({ count }: { count: number }) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.55, duration: 750, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 750, easing: Easing.in(Easing.ease),  useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <View style={{ position: 'absolute', top: -6, right: -5 }}>
      <Animated.View style={[pb.ring, { transform: [{ scale: pulse }] }]} />
      <View style={pb.dot}>
        <Text style={pb.dotTxt}>{count > 9 ? '9+' : count}</Text>
      </View>
    </View>
  );
}
const pb = StyleSheet.create({
  ring:   { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(244,67,54,0.28)', top: 0, right: 0 },
  dot:    { width: 18, height: 18, borderRadius: 9, backgroundColor: '#F44336', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  dotTxt: { color: '#fff', fontSize: 9.5, fontFamily: 'Inter_700Bold', lineHeight: 13 },
});

// ─── Star Row ──────────────────────────────────────────────────────────────────
function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  const full = Math.floor(rating);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Text style={{ fontSize: 11, letterSpacing: -1 }}>{'⭐'.repeat(full)}</Text>
      <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10.5, fontFamily: 'Inter_400Regular' }}>
        {rating.toFixed(1)} ({reviews})
      </Text>
    </View>
  );
}

// ─── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ p, onAdd }: { p: Product; onAdd: () => void }) {
  const cardScale = useRef(new Animated.Value(1)).current;
  const glowA     = useRef(new Animated.Value(0)).current;
  const addScale  = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => {
    Animated.spring(cardScale, { toValue: 0.965, useNativeDriver: true }).start();
    Animated.timing(glowA, { toValue: 1, duration: 180, useNativeDriver: false }).start();
  };
  const onPressOut = () => {
    Animated.spring(cardScale, { toValue: 1, useNativeDriver: true }).start();
    Animated.timing(glowA, { toValue: 0, duration: 220, useNativeDriver: false }).start();
  };
  const tapAdd = () => {
    Animated.sequence([
      Animated.spring(addScale, { toValue: 0.82, useNativeDriver: true, speed: 80 }),
      Animated.spring(addScale, { toValue: 1,    useNativeDriver: true, speed: 40 }),
    ]).start();
    onAdd();
  };

  const border = glowA.interpolate({ inputRange: [0, 1], outputRange: ['rgba(0,188,212,0.18)', 'rgba(0,188,212,0.75)'] });
  const shadow = glowA.interpolate({ inputRange: [0, 1], outputRange: ['rgba(0,188,212,0)', 'rgba(0,188,212,0.22)'] });

  return (
    <Animated.View style={[pcs.outer, { transform: [{ scale: cardScale }] }]}>
      <Animated.View style={[pcs.card, { borderColor: border, shadowColor: shadow }]}>
        {/* Badge */}
        {p.badge ? (
          <LinearGradient colors={['#00BCD4', '#0097A7']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={pcs.badge}>
            <Text style={pcs.badgeTxt}>{p.badge}</Text>
          </LinearGradient>
        ) : null}

        {/* Emoji area */}
        <View style={pcs.emojiBox}>
          <Text style={pcs.emoji}>{p.emoji}</Text>
          {/* subtle inner glow */}
          <View style={pcs.emojiGlow} />
        </View>

        {/* Text info */}
        <View style={pcs.info}>
          <Text style={pcs.title} numberOfLines={2}>{p.title}</Text>
          <Text style={pcs.sub} numberOfLines={1}>{p.subtitle}</Text>
          <Stars rating={p.rating} reviews={p.reviews} />
        </View>

        {/* Footer: price + add */}
        <View style={pcs.footer}>
          <Text style={pcs.price}>{p.price}</Text>
          <Animated.View style={{ transform: [{ scale: addScale }] }}>
            <TouchableOpacity onPress={tapAdd} activeOpacity={0.9}>
              <LinearGradient
                colors={['#00BCD4', '#0097A7']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={pcs.addBtn}
              >
                <Feather name="plus" size={16} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}
const pcs = StyleSheet.create({
  outer:    { width: CARD_W, marginBottom: 12 },
  card:     {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 22, borderWidth: 1.5, overflow: 'hidden',
    padding: 14, gap: 10,
    shadowOffset: { width: 0, height: 6 }, shadowOpacity: 1, shadowRadius: 18, elevation: 8,
  },
  badge:    { position: 'absolute', top: 10, left: 10, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, zIndex: 5 },
  badgeTxt: { color: '#fff', fontSize: 10, fontFamily: 'Vazirmatn_700Bold' },
  emojiBox: { width: '100%', height: 86, borderRadius: 16,
    backgroundColor: 'rgba(0,188,212,0.06)', borderWidth: 1, borderColor: 'rgba(0,188,212,0.12)',
    alignItems: 'center', justifyContent: 'center', marginTop: 10, overflow: 'hidden' },
  emojiGlow:{ position: 'absolute', bottom: -10, width: 60, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,188,212,0.15)' },
  emoji:    { fontSize: 42 },
  info:     { gap: 5 },
  title:    { fontSize: 13, color: '#fff', fontFamily: 'Vazirmatn_600SemiBold', lineHeight: 21, textAlign: 'right' },
  sub:      { fontSize: 11.5, color: 'rgba(255,255,255,0.45)', fontFamily: 'Vazirmatn_400Regular', textAlign: 'right' },
  footer:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  price:    { fontSize: 13.5, color: '#4DD0E1', fontFamily: 'Vazirmatn_700Bold', letterSpacing: 0.2 },
  addBtn:   { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.55, shadowRadius: 10, elevation: 8 },
});

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function ShopScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ name?: string; dept?: string }>();

  const studentName = params.name || 'خوێندکار';
  const studentDept = params.dept ? (DEPT_MAP[params.dept] ?? params.dept) : 'ئەکادیمی ستۆر';
  const avatarChar  = studentName.trim().charAt(0).toUpperCase();

  const [search,       setSearch]       = useState('');
  const [activeCat,    setActiveCat]    = useState('all');
  const [cartCount,    setCartCount]    = useState(2);
  const [bannerIdx,    setBannerIdx]    = useState(0);
  const [srchFocused,  setSrchFocused]  = useState(false);

  const bannerFade    = useRef(new Animated.Value(1)).current;
  const entranceFade  = useRef(new Animated.Value(0)).current;
  const entranceSlide = useRef(new Animated.Value(28)).current;
  const chipScales    = useRef(CATEGORIES.map(() => new Animated.Value(1))).current;
  const headerBlur    = useRef(new Animated.Value(0)).current;  // cosmetic

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  // Entrance
  useEffect(() => {
    Animated.parallel([
      Animated.timing(entranceFade,  { toValue: 1, duration: 560, useNativeDriver: true }),
      Animated.timing(entranceSlide, { toValue: 0, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, []);

  // Banner auto-rotate
  useEffect(() => {
    const id = setInterval(() => {
      Animated.timing(bannerFade, { toValue: 0, duration: 280, useNativeDriver: true }).start(() => {
        setBannerIdx(i => (i + 1) % BANNERS.length);
        Animated.timing(bannerFade, { toValue: 1, duration: 360, useNativeDriver: true }).start();
      });
    }, 4200);
    return () => clearInterval(id);
  }, []);

  const tapCat = (idx: number, id: string) => {
    setActiveCat(id);
    Animated.sequence([
      Animated.spring(chipScales[idx], { toValue: 1.12, useNativeDriver: true, speed: 60, bounciness: 12 }),
      Animated.spring(chipScales[idx], { toValue: 1,    useNativeDriver: true, speed: 30 }),
    ]).start();
  };

  const banner   = BANNERS[bannerIdx];
  const q        = search.toLowerCase();
  const filtered = PRODUCTS.filter(p =>
    (activeCat === 'all' || p.cat === activeCat) &&
    (q === '' || p.title.includes(q) || p.subtitle.toLowerCase().includes(q))
  );
  const colA = filtered.filter((_, i) => i % 2 === 0);
  const colB = filtered.filter((_, i) => i % 2 === 1);

  return (
    <Animated.View style={[s.root, { opacity: entranceFade }]}>
      <StatusBar barStyle="light-content" />

      {/* ── Background ── */}
      <LinearGradient
        colors={['#050C2E', '#0D1560', '#1A237E', '#0A3080']}
        start={{ x: 0.1, y: 0 }} end={{ x: 0.85, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.blob1} />
      <View style={s.blob2} />
      <View style={s.blob3} />

      {/* ── Glass Header ── */}
      <View style={[s.header, { paddingTop: topPad + 10 }]}>
        {/* Left: avatar + greeting */}
        <View style={s.headerLeft}>
          <LinearGradient colors={['rgba(0,188,212,0.25)', 'rgba(0,151,167,0.15)']} style={s.avatar}>
            <Text style={s.avatarTxt}>{avatarChar}</Text>
          </LinearGradient>
          <View style={{ gap: 2 }}>
            <Text style={s.greeting}>سڵاو، {studentName} 🎓</Text>
            <Text style={s.greetingSub}>{studentDept}</Text>
          </View>
        </View>

        {/* Right: cart */}
        <View style={s.cartWrap}>
          <View style={s.cartGlowRing} />
          <TouchableOpacity style={s.cartBtn} activeOpacity={0.8}>
            <Ionicons name="cart-outline" size={24} color="#4DD0E1" />
          </TouchableOpacity>
          <PulsingBadge count={cartCount} />
        </View>
      </View>

      {/* ── Scrollable body ── */}
      <Animated.ScrollView
        style={{ flex: 1, transform: [{ translateY: entranceSlide }] }}
        contentContainerStyle={[s.body, { paddingBottom: botPad + 28 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Search bar ── */}
        <View style={[s.searchWrap, srchFocused && s.searchFocused]}>
          <Feather name="search" size={16} color={srchFocused ? '#00BCD4' : 'rgba(255,255,255,0.38)'} style={{ marginHorizontal: 14 }} />
          <TextInput
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="بگەڕێ بۆ کتێب، مەلزەمە، لاپتۆپ..."
            placeholderTextColor="rgba(255,255,255,0.28)"
            textAlign="right"
            onFocus={() => setSrchFocused(true)}
            onBlur={() => setSrchFocused(false)}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} style={{ marginRight: 14 }} activeOpacity={0.7}>
              <View style={s.clearBtn}>
                <Feather name="x" size={11} color="rgba(255,255,255,0.6)" />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Promo Banner ── */}
        <Animated.View style={[s.bannerWrap, { opacity: bannerFade }]}>
          <LinearGradient
            colors={banner.grad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.bannerCard}
          >
            {/* Decorative circles */}
            <View style={s.bCircle1} />
            <View style={s.bCircle2} />
            <View style={s.bCircle3} />

            {/* Content — right-to-left layout */}
            <View style={s.bannerContent}>
              {/* Pill badge */}
              <View style={[s.bannerPill, { borderColor: banner.accent }]}>
                <Text style={[s.bannerPillTxt, { color: banner.accent }]}>{banner.pill}</Text>
              </View>

              <View style={s.bannerTextRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.bannerTitle}>{banner.title}</Text>
                  <Text style={s.bannerSub}>{banner.sub}</Text>
                </View>
                <Text style={s.bannerEmoji}>{banner.emoji}</Text>
              </View>
            </View>

            {/* Dots */}
            <View style={s.bannerDots}>
              {BANNERS.map((_, i) => (
                <TouchableOpacity key={i} onPress={() => setBannerIdx(i)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Animated.View style={[s.bannerDot, i === bannerIdx && { width: 22, backgroundColor: banner.accent }]} />
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Category chips ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.chipsScroll}
          contentContainerStyle={s.chipsRow}
        >
          {CATEGORIES.map((cat, idx) => {
            const active = activeCat === cat.id;
            return (
              <Animated.View key={cat.id} style={{ transform: [{ scale: chipScales[idx] }] }}>
                <TouchableOpacity
                  onPress={() => tapCat(idx, cat.id)}
                  activeOpacity={0.82}
                  style={[s.chip, active && s.chipActive]}
                >
                  {active && (
                    <LinearGradient
                      colors={['#00BCD4', '#0097A7']}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[StyleSheet.absoluteFill, { borderRadius: 50 }]}
                    />
                  )}
                  <Text style={[s.chipTxt, active && s.chipTxtActive]}>{cat.label}</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </ScrollView>

        {/* ── Section header ── */}
        <View style={s.secRow}>
          <Text style={s.secTitle}>
            {activeCat === 'all'
              ? 'بەرهەمە ئەکادیمییەکان'
              : CATEGORIES.find(c => c.id === activeCat)?.label ?? ''}
          </Text>
          <View style={s.secCountWrap}>
            <Text style={s.secCount}>{filtered.length}</Text>
            <Text style={s.secCountLabel}> بەرهەم</Text>
          </View>
        </View>

        {/* ── Product grid ── */}
        {filtered.length === 0 ? (
          <View style={s.empty}>
            <Text style={{ fontSize: 48 }}>🔍</Text>
            <Text style={s.emptyTxt}>هیچ بەرهەمێک نەدۆزرایەوە</Text>
          </View>
        ) : (
          <View style={s.grid}>
            <View style={s.col}>
              {colA.map(p => <ProductCard key={p.id} p={p} onAdd={() => setCartCount(c => c + 1)} />)}
            </View>
            <View style={s.col}>
              {colB.map(p => <ProductCard key={p.id} p={p} onAdd={() => setCartCount(c => c + 1)} />)}
            </View>
          </View>
        )}
      </Animated.ScrollView>
    </Animated.View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root:  { flex: 1, backgroundColor: '#050C2E' },

  // Ambient blobs
  blob1: { position: 'absolute', width: 400, height: 400, borderRadius: 200, backgroundColor: 'rgba(0,188,212,0.06)', top: -140, right: -150 },
  blob2: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(26,35,126,0.4)', bottom: 100, left: -100 },
  blob3: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(0,188,212,0.04)', top: 360, left: -50 },

  // ── Header
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 16,
    backgroundColor: 'rgba(5,12,46,0.82)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'rgba(0,188,212,0.55)',
  },
  avatarTxt:  { color: '#4DD0E1', fontSize: 20, fontFamily: 'Vazirmatn_700Bold' },
  greeting:   { color: '#fff', fontSize: 15.5, fontFamily: 'Vazirmatn_600SemiBold', lineHeight: 26 },
  greetingSub:{ color: 'rgba(255,255,255,0.48)', fontSize: 12, fontFamily: 'Vazirmatn_400Regular' },

  // Cart button
  cartWrap: { position: 'relative' },
  cartGlowRing: {
    position: 'absolute', top: -5, left: -5, right: -5, bottom: -5,
    borderRadius: 22, borderWidth: 1, borderColor: 'rgba(0,188,212,0.18)',
  },
  cartBtn: {
    width: 50, height: 50, borderRadius: 17,
    backgroundColor: 'rgba(0,188,212,0.1)', borderWidth: 1.5, borderColor: 'rgba(0,188,212,0.28)',
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Scroll body
  body: { paddingHorizontal: 20, paddingTop: 22, gap: 20 },

  // ── Search
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 50, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.12)',
    minHeight: 54,
  },
  searchFocused: {
    borderColor: 'rgba(0,188,212,0.75)',
    backgroundColor: 'rgba(0,188,212,0.055)',
    shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 10,
  },
  searchInput: {
    flex: 1, paddingVertical: 14, paddingHorizontal: 4,
    fontSize: 14, color: '#fff',
    fontFamily: 'Vazirmatn_400Regular', lineHeight: 26,
  },
  clearBtn: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },

  // ── Banner
  bannerWrap: {
    borderRadius: 26, overflow: 'hidden',
    shadowColor: '#00BCD4', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 28, elevation: 14,
  },
  bannerCard:    { minHeight: 170, overflow: 'hidden' },
  bCircle1:      { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.055)', top: -70, right: -50 },
  bCircle2:      { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.04)', top: 30, right: 90 },
  bCircle3:      { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.04)', bottom: -20, left: 40 },
  bannerContent: { padding: 22, gap: 10 },
  bannerPill:    { alignSelf: 'flex-end', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 5, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  bannerPillTxt: { fontSize: 12, fontFamily: 'Vazirmatn_700Bold' },
  bannerTextRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 12 },
  bannerEmoji:   { fontSize: 44, marginTop: -6 },
  bannerTitle:   { color: '#fff', fontSize: 16, fontFamily: 'Vazirmatn_700Bold', lineHeight: 29, textAlign: 'right', marginBottom: 6 },
  bannerSub:     { color: 'rgba(255,255,255,0.72)', fontSize: 12.5, fontFamily: 'Vazirmatn_400Regular', lineHeight: 22, textAlign: 'right' },
  bannerDots:    { flexDirection: 'row', justifyContent: 'flex-end', gap: 6, paddingRight: 22, paddingBottom: 16 },
  bannerDot:     { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },

  // ── Category chips
  chipsScroll: { marginHorizontal: -20 },
  chipsRow:    { paddingHorizontal: 20, gap: 10, flexDirection: 'row' },
  chip:        {
    paddingHorizontal: 18, paddingVertical: 10, borderRadius: 50, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.13)',
  },
  chipActive:    { borderColor: '#00BCD4', backgroundColor: 'transparent' },
  chipTxt:       { color: 'rgba(255,255,255,0.65)', fontSize: 13.5, fontFamily: 'Vazirmatn_500Medium' },
  chipTxtActive: { color: '#fff', fontFamily: 'Vazirmatn_700Bold' },

  // ── Section header
  secRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secTitle:     { color: '#fff', fontSize: 16.5, fontFamily: 'Vazirmatn_700Bold' },
  secCountWrap: { flexDirection: 'row', alignItems: 'center' },
  secCount:     { color: '#4DD0E1', fontSize: 13, fontFamily: 'Vazirmatn_700Bold' },
  secCountLabel:{ color: 'rgba(255,255,255,0.45)', fontSize: 12.5, fontFamily: 'Vazirmatn_400Regular' },

  // ── Grid
  grid: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  col:  { flex: 1 },

  // ── Empty state
  empty:    { alignItems: 'center', paddingVertical: 60, gap: 14 },
  emptyTxt: { color: 'rgba(255,255,255,0.45)', fontSize: 15, fontFamily: 'Vazirmatn_500Medium' },
});
