import { useEffect, useState } from 'react';
import { Alert, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/authContext';
import { useTheme } from '@/hooks/useTheme';

const GENDERS = [
  { label: 'Female', value: 'female' },
  { label: 'Male', value: 'male' },
  { label: 'Other', value: 'other' },
] as const;

const LOOKING_FOR = [
  { label: 'Any', value: 'any' },
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
] as const;

function parseList(text: string): string[] {
  return text
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatGender(value?: string | null) {
  if (!value) return '—';
  const lower = value.toLowerCase();
  if (lower === 'girl' || lower === 'female') return 'Female';
  if (lower === 'boy' || lower === 'male') return 'Male';
  if (lower === 'any') return 'Any';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function ProfileScreen() {
  const colors = useTheme();
  const { user, saveProfile, signOut, deleteAccount } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [gender, setGender] = useState(user?.gender || 'female');
  const [age, setAge] = useState(String(user?.age || 22));
  const [lookingFor, setLookingFor] = useState(user?.preferred_gender || 'any');
  const [preferredAgeMin, setPreferredAgeMin] = useState(
    user?.preferred_age_min ? String(user.preferred_age_min) : ''
  );
  const [preferredAgeMax, setPreferredAgeMax] = useState(
    user?.preferred_age_max ? String(user.preferred_age_max) : ''
  );
  const [preferredCountries, setPreferredCountries] = useState(
    (user?.preferred_countries || []).join(', ')
  );
  const [excludedCountries, setExcludedCountries] = useState(
    (user?.avoided_countries || []).join(', ')
  );
  const [bio, setBio] = useState(
    user?.bio || 'Collecting warm letters, sunsets, and late-night thoughts.'
  );
  const [hobbies, setHobbies] = useState(
    (user?.hobbies?.length ? user.hobbies : ['Photography', 'Music', 'Journaling']).join(', ')
  );
  const [intent, setIntent] = useState(user?.relationship_intent || 'Meaningful conversations');
  const [location, setLocation] = useState(user?.country || '');
  const [letterAlerts, setLetterAlerts] = useState(true);
  const [anonymousMode, setAnonymousMode] = useState(true);
  const [androidKbHeight, setAndroidKbHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setAndroidKbHeight(Math.max(0, e.endCoordinates.height - 56));
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKbHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const initials = (user?.full_name || user?.username || 'B').slice(0, 2).toUpperCase();

  const handleToggleEdit = async () => {
    if (!isEditing) {
      setFullName(user?.full_name || '');
      setUsername(user?.username || '');
      setGender(user?.gender || 'female');
      setAge(String(user?.age || 22));
      setLookingFor(user?.preferred_gender || 'any');
      setPreferredAgeMin(user?.preferred_age_min ? String(user.preferred_age_min) : '');
      setPreferredAgeMax(user?.preferred_age_max ? String(user.preferred_age_max) : '');
      setPreferredCountries((user?.preferred_countries || []).join(', '));
      setExcludedCountries((user?.avoided_countries || []).join(', '));
      setBio(user?.bio || bio);
      setHobbies(user?.hobbies?.length ? user.hobbies.join(', ') : hobbies);
      setIntent(user?.relationship_intent || intent);
      setLocation(user?.country || '');
      setFeedback(null);
      setIsEditing(true);
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      await saveProfile({
        username: username.trim(),
        full_name: fullName.trim() || null,
        gender,
        age: Number(age) || 22,
        country: location.trim() || null,
        preferred_gender: lookingFor,
        preferred_age_min: preferredAgeMin.trim() ? Number(preferredAgeMin) : null,
        preferred_age_max: preferredAgeMax.trim() ? Number(preferredAgeMax) : null,
        preferred_countries: parseList(preferredCountries),
        avoided_countries: parseList(excludedCountries),
        bio: bio.trim() || null,
        hobbies: parseList(hobbies),
        relationship_intent: intent.trim() || null,
      });
      setIsEditing(false);
      setFeedback({ type: 'success', text: 'Profile updated!' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Account', 'Permanently delete your Blushby account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAccount().catch(() => {});
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 32 + androidKbHeight }]}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.bannerCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.coverBanner, { backgroundColor: colors.accent }]} />
          <View style={styles.header}>
            <View style={[styles.avatar, styles.avatarLift, { backgroundColor: '#EC4899' }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Text style={[styles.name, { color: colors.text }]}>
              {user?.full_name || user?.username}
            </Text>
            <Text style={[styles.handle, { color: colors.textSecondary }]}>
              @{user?.username} · {user?.country || 'Location not set'}
            </Text>

            <Pressable
              onPress={handleToggleEdit}
              disabled={saving}
              style={[
                styles.editBtn,
                {
                  borderColor: isEditing ? colors.accent : colors.border,
                  backgroundColor: isEditing ? colors.accent : colors.card,
                },
              ]}>
              <Text style={[styles.editBtnText, { color: isEditing ? '#FFFFFF' : colors.accent }]}>
                {saving ? 'Saving...' : isEditing ? 'Save Profile' : 'Edit Profile'}
              </Text>
            </Pressable>
          </View>
        </View>

        {feedback ? (
          <View
            style={[
              styles.alertBox,
              {
                backgroundColor: feedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
                borderColor: feedback.type === 'error' ? '#FECACA' : '#A7F3D0',
              },
            ]}>
            <Text
              style={{
                color: feedback.type === 'error' ? '#DC2626' : '#059669',
                fontSize: 13,
                fontWeight: '600',
              }}>
              {feedback.text}
            </Text>
          </View>
        ) : null}

        <View style={styles.balanceRow}>
          <View style={[styles.balanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.balanceVal, { color: colors.accent }]}>
              {user?.coins_balance ?? 120}
            </Text>
            <Text style={[styles.balanceLbl, { color: colors.textSecondary }]}>Coins Balance</Text>
          </View>
          <View style={[styles.balanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.balanceVal, { color: colors.accent }]}>
              {user?.hype_points ?? 0}
            </Text>
            <Text style={[styles.balanceLbl, { color: colors.textSecondary }]}>Hype Points</Text>
          </View>
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Profile Details</Text>

          {isEditing ? (
            <View style={styles.form}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Full Name</Text>
              <TextInput
                value={fullName}
                onChangeText={setFullName}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Username</Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Gender</Text>
              <View style={styles.pillRow}>
                {GENDERS.map((item) => {
                  const active = gender === item.value;
                  return (
                    <Pressable
                      key={item.value}
                      onPress={() => setGender(item.value)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text style={{ color: active ? colors.accent : colors.textSecondary, fontWeight: '600' }}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Age</Text>
              <TextInput
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Looking For</Text>
              <View style={styles.pillRow}>
                {LOOKING_FOR.map((item) => {
                  const active = lookingFor === item.value;
                  return (
                    <Pressable
                      key={item.value}
                      onPress={() => setLookingFor(item.value)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text style={{ color: active ? colors.accent : colors.textSecondary, fontWeight: '600' }}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.balanceRow}>
                <View style={styles.flex}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Min Age</Text>
                  <TextInput
                    value={preferredAgeMin}
                    onChangeText={setPreferredAgeMin}
                    keyboardType="number-pad"
                    placeholder="18"
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                  />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Max Age</Text>
                  <TextInput
                    value={preferredAgeMax}
                    onChangeText={setPreferredAgeMax}
                    keyboardType="number-pad"
                    placeholder="35"
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                  />
                </View>
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Preferred Countries</Text>
              <TextInput
                value={preferredCountries}
                onChangeText={setPreferredCountries}
                placeholder="India, Japan, France"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Excluded Countries</Text>
              <TextInput
                value={excludedCountries}
                onChangeText={setExcludedCountries}
                placeholder="Optional"
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Bio / About Me</Text>
              <TextInput
                value={bio}
                onChangeText={setBio}
                multiline
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Hobbies &amp; Interests
              </Text>
              <TextInput
                value={hobbies}
                onChangeText={setHobbies}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Relationship Intent
              </Text>
              <TextInput
                value={intent}
                onChangeText={setIntent}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Location / Country</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />
            </View>
          ) : (
            <View style={styles.detailsList}>
              <DetailRow
                label="Gender & Age"
                value={`${formatGender(user?.gender)}, ${user?.age ?? '—'}`}
                colors={colors}
              />
              <DetailRow
                label="Looking For"
                value={`${formatGender(user?.preferred_gender || 'any')}${
                  user?.preferred_age_min || user?.preferred_age_max
                    ? ` · ${user?.preferred_age_min || 18}–${user?.preferred_age_max || 99}`
                    : ''
                }`}
                colors={colors}
              />
              <DetailRow
                label="Preferred Countries"
                value={user?.preferred_countries?.length ? user.preferred_countries.join(', ') : 'Any'}
                colors={colors}
              />
              <DetailRow
                label="Excluded Countries"
                value={user?.avoided_countries?.length ? user.avoided_countries.join(', ') : 'None'}
                colors={colors}
              />
              <DetailRow label="Bio" value={user?.bio || bio} colors={colors} />
              <DetailRow
                label="Hobbies & Interests"
                value={user?.hobbies?.length ? user.hobbies.join(', ') : hobbies}
                colors={colors}
              />
              <DetailRow
                label="Relationship Intent"
                value={user?.relationship_intent || intent}
                colors={colors}
              />
            </View>
          )}
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings &amp; Account</Text>
          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>Letter Delivery Alerts</Text>
              <Text style={[styles.settingSub, { color: colors.textSecondary }]}>
                Notify when the Postman delivers a letter
              </Text>
            </View>
            <Switch value={letterAlerts} onValueChange={setLetterAlerts} />
          </View>
          <View style={styles.settingRow}>
            <View style={styles.flex}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Protect Identity in Match
              </Text>
              <Text style={[styles.settingSub, { color: colors.textSecondary }]}>
                Stay anonymous until you choose to reveal
              </Text>
            </View>
            <Switch value={anonymousMode} onValueChange={setAnonymousMode} />
          </View>
          <View style={styles.balanceRow}>
            <Pressable
              onPress={signOut}
              style={[styles.accountBtn, { borderColor: colors.border }]}>
              <Text style={[styles.accountBtnText, { color: colors.text }]}>Sign Out</Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={[styles.accountBtn, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}>
              <Text style={[styles.accountBtnText, { color: '#DC2626' }]}>Delete Account</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  content: {
    padding: Spacing.three,
    gap: 14,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    gap: 6,
    paddingBottom: 16,
    paddingHorizontal: 14,
  },
  bannerCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  coverBanner: {
    height: 74,
  },
  avatarLift: {
    marginTop: -38,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  settingSub: {
    fontSize: 12,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
  },
  handle: {
    fontSize: 13.5,
  },
  editBtn: {
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  alertBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  balanceRow: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  balanceVal: {
    fontSize: 22,
    fontWeight: '800',
  },
  balanceLbl: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  infoCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  form: {
    gap: 8,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  detailsList: {
    gap: 12,
  },
  detailRow: {
    gap: 2,
  },
  detailValue: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  accountBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  accountBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
});
