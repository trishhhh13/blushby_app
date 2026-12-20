import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { CURRENT_USER } from '@/data/mockSocial';
import { useTheme } from '@/hooks/useTheme';

const GENDERS = ['Female', 'Male', 'Other'] as const;
const LOOKING_FOR = ['Any', 'Male', 'Female'] as const;

export default function ProfileScreen() {
  const colors = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(CURRENT_USER.name);
  const [handle, setHandle] = useState(CURRENT_USER.handle);
  const [gender, setGender] = useState<(typeof GENDERS)[number]>('Female');
  const [age, setAge] = useState('23');
  const [lookingFor, setLookingFor] = useState<(typeof LOOKING_FOR)[number]>('Any');
  const [ageRange, setAgeRange] = useState('20–28');
  const [preferredCountries, setPreferredCountries] = useState('India, Japan, France');
  const [excludedCountries, setExcludedCountries] = useState('None');
  const [bio, setBio] = useState(CURRENT_USER.bio);
  const [hobbies, setHobbies] = useState('Photography, Music, Journaling');
  const [intent, setIntent] = useState('Meaningful conversations');
  const [location, setLocation] = useState('Mumbai, India');

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || CURRENT_USER.initials;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={[styles.avatar, { backgroundColor: CURRENT_USER.avatarColor }]}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{fullName}</Text>
          <Text style={[styles.handle, { color: colors.textSecondary }]}>
            {handle} · {location}
          </Text>

          <Pressable
            onPress={() => setIsEditing((prev) => !prev)}
            style={[
              styles.editBtn,
              {
                borderColor: isEditing ? colors.accent : colors.border,
                backgroundColor: isEditing ? colors.accent : colors.card,
              },
            ]}>
            <Text style={[styles.editBtnText, { color: isEditing ? '#FFFFFF' : colors.accent }]}>
              {isEditing ? 'Save Profile' : 'Edit Profile'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.balanceRow}>
          <View style={[styles.balanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.balanceVal, { color: colors.accent }]}>120</Text>
            <Text style={[styles.balanceLbl, { color: colors.textSecondary }]}>Coins Balance</Text>
          </View>
          <View style={[styles.balanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.balanceVal, { color: colors.accent }]}>450</Text>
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

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Handle</Text>
              <TextInput
                value={handle}
                onChangeText={setHandle}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Gender</Text>
              <View style={styles.pillRow}>
                {GENDERS.map((item) => {
                  const active = gender === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setGender(item)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text style={{ color: active ? colors.accent : colors.textSecondary, fontWeight: '600' }}>
                        {item}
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
                  const active = lookingFor === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setLookingFor(item)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text style={{ color: active ? colors.accent : colors.textSecondary, fontWeight: '600' }}>
                        {item}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Preferred Age Range</Text>
              <TextInput
                value={ageRange}
                onChangeText={setAgeRange}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Preferred Countries</Text>
              <TextInput
                value={preferredCountries}
                onChangeText={setPreferredCountries}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Excluded Countries</Text>
              <TextInput
                value={excludedCountries}
                onChangeText={setExcludedCountries}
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

              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Location / City</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              />
            </View>
          ) : (
            <View style={styles.detailsList}>
              <DetailRow label="Gender & Age" value={`${gender}, ${age}`} colors={colors} />
              <DetailRow label="Looking For" value={`${lookingFor} · ${ageRange}`} colors={colors} />
              <DetailRow label="Preferred Countries" value={preferredCountries} colors={colors} />
              <DetailRow label="Excluded Countries" value={excludedCountries} colors={colors} />
              <DetailRow label="Bio" value={bio} colors={colors} />
              <DetailRow label="Hobbies & Interests" value={hobbies} colors={colors} />
              <DetailRow label="Relationship Intent" value={intent} colors={colors} />
            </View>
          )}
        </View>

        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Settings</Text>
          <Text style={[styles.settingSub, { color: colors.textSecondary }]}>
            Privacy preferences, preferred countries, and account settings will appear here.
          </Text>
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
  content: {
    padding: Spacing.three,
    gap: 14,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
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
  settingSub: {
    fontSize: 13.5,
    lineHeight: 19,
  },
});
