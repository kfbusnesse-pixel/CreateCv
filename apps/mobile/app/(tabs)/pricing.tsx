import React from 'react';
import { View, Text, ScrollView, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '@/contexts/LanguageContext';
import { useColors } from '@/hooks/useColors';

const PLANS = [
  {
    id: 'simple', price: '4.99€', icon: 'document-text-outline' as const,
    nameKey: 'templateSimple', color: '#3b82f6',
    features: ['1-page clean CV', 'AI-generated content', 'PDF download', 'ATS-friendly'],
  },
  {
    id: 'professional', price: '7.99€', icon: 'briefcase-outline' as const,
    nameKey: 'templateProfessional', color: '#1e293b',
    features: ['1-page professional CV', 'Dark header design', 'AI-generated content', 'PDF download'],
  },
  {
    id: 'premium', price: '9.99€', icon: 'star-outline' as const,
    nameKey: 'templatePremium', color: '#7c3aed', badge: 'Popular',
    features: ['1-page premium CV', 'Modern purple design', 'Skills visual bars', 'PDF download'],
  },
  {
    id: 'premium-cover', price: '12.99€', icon: 'documents-outline' as const,
    nameKey: 'templatePremiumCover', color: '#0f766e',
    features: ['CV + Cover Letter', 'Matching design', 'AI-generated both', 'PDF download'],
  },
];

export default function PricingScreen() {
  const { t } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 20) }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('pricingTitle')}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{t('pricingSubtitle')}</Text>

        <View style={[styles.badge, { backgroundColor: colors.primary + '15' }]}>
          <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
          <Text style={[styles.badgeText, { color: colors.primary }]}>{t('oneTimePayment')}</Text>
        </View>
      </View>

      {/* Cards */}
      <View style={styles.cards}>
        {PLANS.map(plan => (
          <View key={plan.id} style={[styles.card, { borderColor: plan.color, backgroundColor: colors.card }]}>
            {plan.badge && (
              <View style={[styles.popularBadge, { backgroundColor: plan.color }]}>
                <Text style={styles.popularText}>{plan.badge}</Text>
              </View>
            )}
            <View style={[styles.cardIconWrap, { backgroundColor: plan.color + '18' }]}>
              <Ionicons name={plan.icon} size={32} color={plan.color} />
            </View>
            <Text style={[styles.planName, { color: colors.foreground }]}>{t(plan.nameKey as keyof typeof t)}</Text>
            <Text style={[styles.planPrice, { color: plan.color }]}>{plan.price}</Text>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            {plan.features.map(f => (
              <View key={f} style={styles.featureRow}>
                <Ionicons name="checkmark-circle" size={16} color={plan.color} />
                <Text style={[styles.featureText, { color: colors.foreground }]}>{f}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={[styles.footer, { backgroundColor: colors.muted }]}>
        <Ionicons name="lock-closed" size={16} color={colors.mutedForeground} />
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>Secured by Stripe · One-time payment · No subscription</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingBottom: 24, alignItems: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26, letterSpacing: -0.5, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, textAlign: 'center', marginBottom: 14 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
  },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  cards: { paddingHorizontal: 20, gap: 14 },
  card: {
    borderWidth: 2, borderRadius: 18, padding: 20, position: 'relative', overflow: 'hidden',
  },
  popularBadge: {
    position: 'absolute', top: 14, right: 14, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  popularText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: '#ffffff' },
  cardIconWrap: {
    width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  planName: { fontFamily: 'Inter_700Bold', fontSize: 19, marginBottom: 4 },
  planPrice: { fontFamily: 'Inter_700Bold', fontSize: 28, marginBottom: 14 },
  divider: { height: 1, marginBottom: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  featureText: { fontFamily: 'Inter_400Regular', fontSize: 14 },
  footer: { margin: 20, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 13, flex: 1 },
});
