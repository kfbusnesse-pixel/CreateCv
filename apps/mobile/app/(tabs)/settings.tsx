import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Constants from 'expo-constants';
import { useLanguage } from '@/contexts/LanguageContext';
import { useColors } from '@/hooks/useColors';
import { AnimatedLogo } from '@/components/AnimatedLogo';

const LANGUAGES = [
  { code: 'EN' as const, flag: '🇬🇧', labelKey: 'lang_en' },
  { code: 'FR' as const, flag: '🇫🇷', labelKey: 'lang_fr' },
  { code: 'ES' as const, flag: '🇪🇸', labelKey: 'lang_es' },
  { code: 'AR' as const, flag: '🇸🇦', labelKey: 'lang_ar' },
];

export default function SettingsScreen() {
  const { t, language, setLanguage } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const version = Constants.expoConfig?.version || '1.0.0';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 20) }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>{t('settingsTitle')}</Text>
      </View>

      {/* Language section */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t('language')}</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {LANGUAGES.map((lang, i) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.langRow,
                i < LANGUAGES.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
              onPress={() => { setLanguage(lang.code); Haptics.selectionAsync(); }}
              activeOpacity={0.7}
            >
              <Text style={styles.flag}>{lang.flag}</Text>
              <Text style={[styles.langName, { color: colors.foreground }]}>{t(lang.labelKey)}</Text>
              <View style={styles.spacer} />
              {language === lang.code && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* About section */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{t('about')}</Text>
        <View style={[styles.aboutCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <AnimatedLogo size="md" showText={true} />
          <Text style={[styles.aboutDesc, { color: colors.mutedForeground }]}>{t('aboutDesc')}</Text>
          <View style={[styles.poweredBy, { backgroundColor: colors.muted }]}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={[styles.poweredByText, { color: colors.mutedForeground }]}>Powered by GPT-4o</Text>
          </View>
        </View>
      </View>

      {/* Links section */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Legal</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { label: t('privacy'), icon: 'shield-outline', url: 'https://curricul.ai/privacy' },
            { label: t('terms'), icon: 'document-outline', url: 'https://curricul.ai/terms' },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.linkRow, i === 0 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={() => Linking.openURL(item.url)}
            >
              <Ionicons name={item.icon as never} size={18} color={colors.mutedForeground} />
              <Text style={[styles.linkText, { color: colors.foreground }]}>{item.label}</Text>
              <View style={styles.spacer} />
              <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={[styles.version, { color: colors.mutedForeground }]}>
        {t('version')} {version}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingBottom: 8 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26, letterSpacing: -0.5 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  card: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  langRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  flag: { fontSize: 22 },
  langName: { fontFamily: 'Inter_500Medium', fontSize: 16 },
  spacer: { flex: 1 },
  aboutCard: { borderWidth: 1, borderRadius: 14, padding: 20, alignItems: 'center', gap: 12 },
  aboutDesc: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  poweredBy: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  poweredByText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  linkRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  linkText: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  version: { fontFamily: 'Inter_400Regular', fontSize: 13, textAlign: 'center', marginTop: 32 },
});
