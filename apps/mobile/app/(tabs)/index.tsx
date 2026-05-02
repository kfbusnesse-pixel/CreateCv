import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useColors } from '@/hooks/useColors';
import { AnimatedLogo } from '@/components/AnimatedLogo';

const STEPS = [
  { icon: 'layers-outline', titleKey: 'step1Title', descKey: 'step1Desc' },
  { icon: 'create-outline', titleKey: 'step2Title', descKey: 'step2Desc' },
  { icon: 'download-outline', titleKey: 'step3Title', descKey: 'step3Desc' },
] as const;

const FEATURES = [
  { icon: 'flash', label: 'AI-Powered', color: '#f59e0b' },
  { icon: 'globe', label: '4 Languages', color: '#22c55e' },
  { icon: 'shield-checkmark', label: 'GDPR Safe', color: '#6366f1' },
] as const;

export default function HomeScreen() {
  const { t } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <View style={[styles.hero, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 16) }]}>
        <View style={styles.logoRow}>
          <AnimatedLogo size="md" showText={true} />
        </View>

        <Text style={styles.heroTitle}>{t('heroTitle')}</Text>
        <Text style={styles.heroSubtitle}>{t('heroSubtitle')}</Text>

        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => router.push('/generate')}
          activeOpacity={0.85}
        >
          <Ionicons name="sparkles" size={18} color="#ffffff" />
          <Text style={styles.ctaText}>{t('startCta')}</Text>
        </TouchableOpacity>

        {/* Feature badges */}
        <View style={styles.featuresRow}>
          {FEATURES.map(f => (
            <View key={f.label} style={styles.featureBadge}>
              <Ionicons name={f.icon as never} size={14} color={f.color} />
              <Text style={styles.featureLabel}>{f.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* How it works */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('howItWorks')}</Text>
        {STEPS.map((step, i) => (
          <View key={i} style={[styles.stepCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.stepNum, { backgroundColor: colors.primary + '15' }]}>
              <Text style={[styles.stepNumText, { color: colors.primary }]}>{i + 1}</Text>
            </View>
            <View style={styles.stepIcon}>
              <Ionicons name={step.icon as never} size={24} color={colors.primary} />
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, { color: colors.foreground }]}>{t(step.titleKey)}</Text>
              <Text style={[styles.stepDesc, { color: colors.mutedForeground }]}>{t(step.descKey)}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* CTA bottom */}
      <View style={styles.bottomCta}>
        <TouchableOpacity
          style={[styles.ctaButton, { paddingHorizontal: 40 }]}
          onPress={() => router.push('/generate')}
          activeOpacity={0.85}
        >
          <Ionicons name="document-text-outline" size={18} color="#ffffff" />
          <Text style={styles.ctaText}>{t('startCta')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    background: 'transparent',
    paddingHorizontal: 24,
    paddingBottom: 32,
    alignItems: 'center',
    backgroundColor: '#3b82f6',
  },
  logoRow: { marginBottom: 28, alignSelf: 'flex-start' },
  heroTitle: {
    fontSize: 30, fontFamily: 'Inter_700Bold', color: '#ffffff',
    textAlign: 'center', letterSpacing: -0.5, lineHeight: 38, marginBottom: 14,
  },
  heroSubtitle: {
    fontSize: 15, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.85)',
    textAlign: 'center', lineHeight: 22, marginBottom: 28,
  },
  ctaButton: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1e293b', paddingHorizontal: 28, paddingVertical: 14,
    borderRadius: 14,
  },
  ctaText: { fontFamily: 'Inter_600SemiBold', fontSize: 16, color: '#ffffff' },
  featuresRow: {
    flexDirection: 'row', gap: 10, marginTop: 20,
    flexWrap: 'wrap', justifyContent: 'center',
  },
  featureBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  featureLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, color: '#ffffff' },
  section: { paddingHorizontal: 20, paddingTop: 32, paddingBottom: 8 },
  sectionTitle: {
    fontFamily: 'Inter_700Bold', fontSize: 20, letterSpacing: -0.3,
    marginBottom: 16,
  },
  stepCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderWidth: 1, borderRadius: 14, padding: 16, marginBottom: 10,
  },
  stepNum: {
    width: 30, height: 30, borderRadius: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { fontFamily: 'Inter_700Bold', fontSize: 14 },
  stepIcon: { width: 40, alignItems: 'center' },
  stepContent: { flex: 1 },
  stepTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, marginBottom: 3 },
  stepDesc: { fontFamily: 'Inter_400Regular', fontSize: 13 },
  bottomCta: { alignItems: 'center', paddingVertical: 24 },
});
