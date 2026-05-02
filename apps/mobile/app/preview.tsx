import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { useRouter, useNavigation } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCV } from '@/contexts/CVContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useColors } from '@/hooks/useColors';

let WebView: any = null;
if (Platform.OS !== 'web') {
  try { WebView = require('react-native-webview').WebView; } catch {}
}

export default function PreviewScreen() {
  const { generatedCV } = useCV();
  const { t } = useLanguage();
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);

  const handlePayAndDownload = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      'Coming Soon',
      'Payment integration via Stripe is coming soon. You will be able to unlock and download your CV as a high-quality PDF.',
      [{ text: 'OK' }]
    );
  };

  if (!generatedCV) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Ionicons name="document-text-outline" size={48} color={colors.mutedForeground} />
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No CV generated yet</Text>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.backBtnText}>{t('back')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, system-ui, sans-serif; padding: 16px; background: #fff; }
        ${generatedCV.style || ''}
        .cv-doc { max-width: 100%; }
        img { max-width: 100%; }
        * { -webkit-user-select: none; user-select: none; }
      </style>
    </head>
    <body>
      <div class="cv-doc">${generatedCV.html || ''}</div>
    </body>
    </html>
  `;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Action bar */}
      <View style={[styles.actionBar, { borderBottomColor: colors.border, paddingTop: Platform.OS === 'web' ? 8 : 0 }]}>
        <TouchableOpacity style={[styles.editBtn, { borderColor: colors.border }]} onPress={() => router.back()}>
          <Ionicons name="create-outline" size={18} color={colors.foreground} />
          <Text style={[styles.editBtnText, { color: colors.foreground }]}>{t('editCV')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.payBtn, { backgroundColor: colors.primary }]} onPress={handlePayAndDownload} activeOpacity={0.85}>
          <Ionicons name="lock-closed" size={16} color="#ffffff" />
          <Text style={styles.payBtnText}>{t('payAndDownload')}</Text>
        </TouchableOpacity>
      </View>

      {/* CV WebView or fallback */}
      {Platform.OS === 'web' ? (
        <View style={{ flex: 1 }}>
          <iframe
            srcDoc={htmlContent}
            style={{ flex: 1, border: 'none', width: '100%', height: '100%' }}
            sandbox="allow-same-origin"
          />
        </View>
      ) : WebView ? (
        <>
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator color={colors.primary} size="large" />
            </View>
          )}
          <WebView
            originWhitelist={['*']}
            source={{ html: htmlContent }}
            style={{ flex: 1 }}
            onLoadEnd={() => setLoading(false)}
            scrollEnabled
            showsVerticalScrollIndicator
          />
        </>
      ) : (
        <View style={[styles.empty, { backgroundColor: colors.background }]}>
          <Ionicons name="checkmark-circle" size={48} color={colors.success} />
          <Text style={[styles.emptyText, { color: colors.foreground }]}>CV Generated!</Text>
          <Text style={[styles.emptySubText, { color: colors.mutedForeground }]}>Pay to download the full PDF</Text>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.primary }]} onPress={handlePayAndDownload}>
            <Text style={styles.backBtnText}>{t('payAndDownload')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Bottom CTA strip */}
      <View style={[styles.bottomStrip, { borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 8) }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.stripTitle, { color: colors.foreground }]}>Your CV is ready!</Text>
          <Text style={[styles.stripSub, { color: colors.mutedForeground }]}>Pay once to download the high-quality PDF</Text>
        </View>
        <TouchableOpacity style={[styles.stripBtn, { backgroundColor: colors.primary }]} onPress={handlePayAndDownload}>
          <Ionicons name="arrow-forward" size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actionBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1,
    backgroundColor: '#ffffff',
  },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9 },
  editBtnText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  payBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 10, paddingVertical: 10 },
  payBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: '#ffffff' },
  loadingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.8)', zIndex: 10 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  emptyText: { fontFamily: 'Inter_600SemiBold', fontSize: 18, textAlign: 'center' },
  emptySubText: { fontFamily: 'Inter_400Regular', fontSize: 14, textAlign: 'center' },
  backBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  backBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: '#ffffff' },
  bottomStrip: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1,
    backgroundColor: '#ffffff',
  },
  stripTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  stripSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  stripBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
