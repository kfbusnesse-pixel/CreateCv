import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity,
  StyleSheet, Image, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';

import { useLanguage } from '@/contexts/LanguageContext';
import { useColors } from '@/hooks/useColors';
import { useCV } from '@/contexts/CVContext';
import { generateCV, extractCV } from '@/lib/api';

const TEMPLATES = [
  { id: 'simple', labelKey: 'templateSimple', price: '4.99€', color: '#3b82f6', icon: 'document-text' },
  { id: 'professional', labelKey: 'templateProfessional', price: '7.99€', color: '#1e293b', icon: 'briefcase' },
  { id: 'premium', labelKey: 'templatePremium', price: '9.99€', color: '#7c3aed', icon: 'star' },
  { id: 'premium-cover', labelKey: 'templatePremiumCover', price: '12.99€', color: '#0f766e', icon: 'documents' },
] as const;

const CV_LANGUAGES = [
  { code: 'EN', flag: '🇬🇧', labelKey: 'lang_en' },
  { code: 'FR', flag: '🇫🇷', labelKey: 'lang_fr' },
  { code: 'ES', flag: '🇪🇸', labelKey: 'lang_es' },
  { code: 'AR', flag: '🇸🇦', labelKey: 'lang_ar' },
];

const COUNTRIES = [
  'Switzerland', 'France', 'United States', 'United Kingdom', 'Germany',
  'Canada', 'Australia', 'Belgium', 'Netherlands', 'Spain', 'Italy',
  'Morocco', 'Algeria', 'Tunisia', 'UAE', 'Qatar', 'Saudi Arabia',
  'Senegal', 'Ivory Coast', 'Portugal', 'Luxembourg', 'Sweden',
  'Norway', 'Denmark', 'Austria', 'Poland', 'Japan', 'China',
  'Brazil', 'Mexico', 'South Africa', 'Nigeria', 'Egypt',
];

export default function GenerateScreen() {
  const { t, isRTL } = useLanguage();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    form, updateField, setForm,
    addExperience, updateExperience, removeExperience,
    addEducation, updateEducation, removeEducation,
    setGeneratedCV, photoUri, setPhotoUri, cvLanguage, setCVLanguage,
  } = useCV();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showCountries, setShowCountries] = useState(false);

  const totalSteps = 5;

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission required'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const importCV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'text/plain'],
      });
      if (result.canceled) return;
      const file = result.assets[0];
      setLoading(true);
      const data = await extractCV({ uri: file.uri, name: file.name, type: file.mimeType || 'application/pdf' });
      setForm(prev => ({
        ...prev,
        name: data.name || prev.name,
        jobTitle: data.jobTitle || prev.jobTitle,
        email: data.email || prev.email,
        phone: data.phone || prev.phone,
        location: data.location || prev.location,
        summary: data.summary || prev.summary,
        skills: data.skills || prev.skills,
        experience: data.experience || prev.experience,
        education: data.education || prev.education,
      }));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('✓', 'CV imported! Check and edit the fields.');
    } catch (e) {
      Alert.alert('Error', t('errorExtracting'));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!form.name || !form.jobTitle) {
      Alert.alert('Required', t('fillRequired')); return;
    }
    setLoading(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const result = await generateCV({ ...form, language: cvLanguage, template: form.template });
      setGeneratedCV(result);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push('/preview');
    } catch (e) {
      Alert.alert('Error', t('errorGenerating'));
    } finally {
      setLoading(false);
    }
  };

  const goNext = () => {
    if (step < totalSteps - 1) {
      setStep(s => s + 1);
      Haptics.selectionAsync();
    }
  };

  const goBack = () => {
    if (step > 0) { setStep(s => s - 1); Haptics.selectionAsync(); }
  };

  const inputStyle = [styles.input, { backgroundColor: colors.inputBackground, borderColor: colors.border, color: colors.foreground }];

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('templateSelect')}</Text>
              <TouchableOpacity onPress={importCV} style={[styles.importBtn, { borderColor: colors.primary }]}>
                <Ionicons name="cloud-upload-outline" size={16} color={colors.primary} />
                <Text style={[styles.importBtnText, { color: colors.primary }]}>{t('importCV')}</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.helper, { color: colors.mutedForeground }]}>{t('importDesc')}</Text>
            <View style={styles.templatesGrid}>
              {TEMPLATES.map(tpl => (
                <TouchableOpacity
                  key={tpl.id}
                  style={[
                    styles.templateCard,
                    { borderColor: form.template === tpl.id ? tpl.color : colors.border },
                    form.template === tpl.id && { borderWidth: 2 },
                  ]}
                  onPress={() => { updateField('template', tpl.id); Haptics.selectionAsync(); }}
                  activeOpacity={0.8}
                >
                  <View style={[styles.templateIcon, { backgroundColor: tpl.color + '18' }]}>
                    <Ionicons name={tpl.icon as never} size={28} color={tpl.color} />
                  </View>
                  {form.template === tpl.id && (
                    <View style={[styles.checkBadge, { backgroundColor: tpl.color }]}>
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    </View>
                  )}
                  <Text style={[styles.templateName, { color: colors.foreground }]}>{t(tpl.labelKey)}</Text>
                  <Text style={[styles.templatePrice, { color: tpl.color }]}>{tpl.price}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>{t('selectLanguage')}</Text>
            <View style={styles.langRow}>
              {CV_LANGUAGES.map(l => (
                <TouchableOpacity
                  key={l.code}
                  style={[styles.langChip, { borderColor: cvLanguage === l.code ? colors.primary : colors.border, backgroundColor: cvLanguage === l.code ? colors.primary + '12' : colors.inputBackground }]}
                  onPress={() => { setCVLanguage(l.code); Haptics.selectionAsync(); }}
                >
                  <Text style={styles.langFlag}>{l.flag}</Text>
                  <Text style={[styles.langLabel, { color: cvLanguage === l.code ? colors.primary : colors.foreground }]}>{t(l.labelKey)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 1:
        return (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('personalInfo')}</Text>
            <TouchableOpacity style={styles.photoSection} onPress={pickPhoto} activeOpacity={0.8}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                  <Ionicons name="person" size={32} color={colors.mutedForeground} />
                </View>
              )}
              <View style={[styles.photoOverlay, { backgroundColor: colors.primary }]}>
                <Ionicons name="camera" size={12} color="#fff" />
              </View>
              <Text style={[styles.photoLabel, { color: colors.mutedForeground }]}>
                {photoUri ? t('changePhoto') : t('addPhoto')}
              </Text>
            </TouchableOpacity>

            <TextInput style={inputStyle} placeholder={t('namePlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.name} onChangeText={v => updateField('name', v)} />
            <TextInput style={inputStyle} placeholder={t('jobTitlePlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.jobTitle} onChangeText={v => updateField('jobTitle', v)} />
            <TextInput style={inputStyle} placeholder={t('emailPlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.email} onChangeText={v => updateField('email', v)} keyboardType="email-address" autoCapitalize="none" />
            <TextInput style={inputStyle} placeholder={t('phonePlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.phone} onChangeText={v => updateField('phone', v)} keyboardType="phone-pad" />
            <TextInput style={inputStyle} placeholder={t('locationPlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.location} onChangeText={v => updateField('location', v)} />
            <TextInput style={inputStyle} placeholder={t('linkedinPlaceholder')} placeholderTextColor={colors.mutedForeground} value={form.linkedin} onChangeText={v => updateField('linkedin', v)} autoCapitalize="none" />
          </View>
        );

      case 2:
        return (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('professionalInfo')}</Text>

            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{t('targetCountry')}</Text>
            <TouchableOpacity
              style={[styles.picker, { backgroundColor: colors.inputBackground, borderColor: colors.border }]}
              onPress={() => setShowCountries(v => !v)}
            >
              <Ionicons name="globe-outline" size={16} color={colors.mutedForeground} />
              <Text style={[styles.pickerText, { color: form.targetCountry ? colors.foreground : colors.mutedForeground }]}>
                {form.targetCountry || t('targetCountry')}
              </Text>
              <Ionicons name={showCountries ? 'chevron-up' : 'chevron-down'} size={16} color={colors.mutedForeground} />
            </TouchableOpacity>

            {showCountries && (
              <ScrollView style={[styles.countryList, { backgroundColor: colors.card, borderColor: colors.border }]} nestedScrollEnabled>
                {COUNTRIES.map(c => (
                  <TouchableOpacity key={c} style={[styles.countryItem, { borderBottomColor: colors.border }]} onPress={() => { updateField('targetCountry', c); setShowCountries(false); }}>
                    <Text style={[styles.countryText, { color: form.targetCountry === c ? colors.primary : colors.foreground, fontFamily: form.targetCountry === c ? 'Inter_600SemiBold' : 'Inter_400Regular' }]}>{c}</Text>
                    {form.targetCountry === c && <Ionicons name="checkmark" size={16} color={colors.primary} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <TextInput
              style={[inputStyle, styles.textarea]}
              placeholder={t('summaryPlaceholder')}
              placeholderTextColor={colors.mutedForeground}
              value={form.summary}
              onChangeText={v => updateField('summary', v)}
              multiline numberOfLines={5} textAlignVertical="top"
            />
          </View>
        );

      case 3:
        return (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('experience')}</Text>
            {form.experience.map((exp, i) => (
              <View key={exp.id} style={[styles.entryCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <View style={styles.entryHeader}>
                  <Text style={[styles.entryNum, { color: colors.primary }]}>#{i + 1}</Text>
                  <TouchableOpacity onPress={() => removeExperience(exp.id)}>
                    <Ionicons name="trash-outline" size={18} color={colors.destructive} />
                  </TouchableOpacity>
                </View>
                <TextInput style={inputStyle} placeholder={t('companyPlaceholder')} placeholderTextColor={colors.mutedForeground} value={exp.company} onChangeText={v => updateExperience(exp.id, 'company', v)} />
                <TextInput style={inputStyle} placeholder={t('positionPlaceholder')} placeholderTextColor={colors.mutedForeground} value={exp.position} onChangeText={v => updateExperience(exp.id, 'position', v)} />
                <TextInput style={inputStyle} placeholder={t('periodPlaceholder')} placeholderTextColor={colors.mutedForeground} value={exp.period} onChangeText={v => updateExperience(exp.id, 'period', v)} />
                <TextInput style={[inputStyle, styles.textarea]} placeholder={t('descriptionPlaceholder')} placeholderTextColor={colors.mutedForeground} value={exp.description} onChangeText={v => updateExperience(exp.id, 'description', v)} multiline numberOfLines={3} textAlignVertical="top" />
              </View>
            ))}
            <TouchableOpacity style={[styles.addBtn, { borderColor: colors.primary }]} onPress={addExperience}>
              <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
              <Text style={[styles.addBtnText, { color: colors.primary }]}>{t('addExperience')}</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { color: colors.foreground, marginTop: 24 }]}>{t('education')}</Text>
            {form.education.map((edu, i) => (
              <View key={edu.id} style={[styles.entryCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
                <View style={styles.entryHeader}>
                  <Text style={[styles.entryNum, { color: colors.secondary }]}>#{i + 1}</Text>
                  <TouchableOpacity onPress={() => removeEducation(edu.id)}>
                    <Ionicons name="trash-outline" size={18} color={colors.destructive} />
                  </TouchableOpacity>
                </View>
                <TextInput style={inputStyle} placeholder={t('schoolPlaceholder')} placeholderTextColor={colors.mutedForeground} value={edu.school} onChangeText={v => updateEducation(edu.id, 'school', v)} />
                <TextInput style={inputStyle} placeholder={t('degreePlaceholder')} placeholderTextColor={colors.mutedForeground} value={edu.degree} onChangeText={v => updateEducation(edu.id, 'degree', v)} />
                <TextInput style={inputStyle} placeholder={t('yearPlaceholder')} placeholderTextColor={colors.mutedForeground} value={edu.year} onChangeText={v => updateEducation(edu.id, 'year', v)} />
              </View>
            ))}
            <TouchableOpacity style={[styles.addBtn, { borderColor: colors.secondary }]} onPress={addEducation}>
              <Ionicons name="add-circle-outline" size={18} color={colors.secondary} />
              <Text style={[styles.addBtnText, { color: colors.secondary }]}>{t('addEducation')}</Text>
            </TouchableOpacity>
          </View>
        );

      case 4:
        return (
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t('skills')}</Text>
            <TextInput
              style={[inputStyle, styles.textarea]}
              placeholder={t('skillsPlaceholder')}
              placeholderTextColor={colors.mutedForeground}
              value={form.skills}
              onChangeText={v => updateField('skills', v)}
              multiline numberOfLines={4} textAlignVertical="top"
            />
            <TextInput
              style={inputStyle}
              placeholder={t('certificationsPlaceholder')}
              placeholderTextColor={colors.mutedForeground}
              value={form.certifications}
              onChangeText={v => updateField('certifications', v)}
            />

            <TouchableOpacity
              style={[styles.generateBtn, { backgroundColor: loading ? colors.mutedForeground : colors.primary }]}
              onPress={handleGenerate}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color="#ffffff" />
                  <Text style={styles.generateBtnText}>{t('generateBtn')}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Progress header */}
      <View style={[styles.header, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 12), borderBottomColor: colors.border }]}>
        <View style={styles.progressRow}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[styles.progressDot, { backgroundColor: i <= step ? colors.primary : colors.border, width: i === step ? 24 : 8 }]}
            />
          ))}
        </View>
        <Text style={[styles.stepCounter, { color: colors.mutedForeground }]}>
          {step + 1} / {totalSteps}
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      {/* Bottom nav */}
      <View style={[styles.bottomNav, { borderTopColor: colors.border, paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 8) }]}>
        <TouchableOpacity
          style={[styles.navBtn, styles.backBtn, { borderColor: colors.border, opacity: step === 0 ? 0.3 : 1 }]}
          onPress={goBack}
          disabled={step === 0}
        >
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={[styles.navBtnText, { color: colors.foreground }]}>{t('back')}</Text>
        </TouchableOpacity>

        {step < totalSteps - 1 && (
          <TouchableOpacity style={[styles.navBtn, styles.nextBtn, { backgroundColor: colors.primary }]} onPress={goNext}>
            <Text style={[styles.navBtnText, { color: '#ffffff' }]}>{t('next')}</Text>
            <Ionicons name="chevron-forward" size={20} color="#ffffff" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1,
  },
  progressRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  progressDot: { height: 8, borderRadius: 4 },
  stepCounter: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  content: { padding: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 18, letterSpacing: -0.3, marginBottom: 12 },
  helper: { fontFamily: 'Inter_400Regular', fontSize: 13, marginBottom: 16 },
  importBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  importBtnText: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  templatesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  templateCard: {
    width: '47%', borderWidth: 1.5, borderRadius: 14, padding: 16,
    alignItems: 'center', backgroundColor: '#ffffff', position: 'relative',
  },
  templateIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  checkBadge: { position: 'absolute', top: 10, right: 10, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  templateName: { fontFamily: 'Inter_600SemiBold', fontSize: 14, textAlign: 'center', marginBottom: 4 },
  templatePrice: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  langFlag: { fontSize: 16 },
  langLabel: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  photoSection: { alignItems: 'center', marginBottom: 20, position: 'relative' },
  avatar: { width: 90, height: 90, borderRadius: 45 },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed' },
  photoOverlay: { position: 'absolute', bottom: 20, right: '32%', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  photoLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 6 },
  input: {
    borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontFamily: 'Inter_400Regular', fontSize: 15, marginBottom: 10,
  },
  textarea: { minHeight: 100, paddingTop: 12 },
  fieldLabel: { fontFamily: 'Inter_500Medium', fontSize: 13, marginBottom: 6 },
  picker: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 10,
  },
  pickerText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 15 },
  countryList: { borderWidth: 1, borderRadius: 10, maxHeight: 200, marginBottom: 10 },
  countryItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  countryText: { fontSize: 15 },
  entryCard: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 12 },
  entryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  entryNum: { fontFamily: 'Inter_700Bold', fontSize: 14 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center', marginBottom: 8 },
  addBtnText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  generateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 14, paddingVertical: 16, marginTop: 24 },
  generateBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 17, color: '#ffffff' },
  bottomNav: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, backgroundColor: '#ffffff' },
  navBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, paddingVertical: 13 },
  backBtn: { borderWidth: 1 },
  nextBtn: {},
  navBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
});
