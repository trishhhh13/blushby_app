import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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

export function AuthScreen() {
  const colors = useTheme();
  const { signIn, signUp } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<string>('female');
  const [age, setAge] = useState('22');
  const [country, setCountry] = useState('');
  const [preferredGender, setPreferredGender] = useState<string>('any');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );

  const handleSubmit = async () => {
    setFeedback(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }

    if (isSignUp && password.length < 8) {
      setFeedback({ type: 'error', text: 'Password must be at least 8 characters.' });
      return;
    }

    if (!isSignUp && !password) {
      setFeedback({ type: 'error', text: 'Please enter your password.' });
      return;
    }

    if (isSignUp && username.trim().length < 3) {
      setFeedback({ type: 'error', text: 'Username must be at least 3 characters.' });
      return;
    }

    setSubmitting(true);
    try {
      if (isSignUp) {
        const res = await signUp({
          email: trimmedEmail,
          password,
          username: username.trim(),
          full_name: fullName.trim() || null,
          gender,
          age: Number(age) || 22,
          country: country.trim() || null,
          preferred_gender: preferredGender,
        });
        if (res.emailConfirmationRequired) {
          setIsSignUp(false);
          setFeedback({
            type: 'success',
            text: 'Account created! Confirm your email, then sign in.',
          });
        }
      } else {
        await signIn(trimmedEmail, password);
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error instanceof Error ? error.message : 'Authentication failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.logoDot, { backgroundColor: colors.accent }]}>
              <Text style={styles.logoText}>B</Text>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {isSignUp ? 'Create your account' : 'Welcome to Blushby'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {isSignUp
                ? 'Join Blushby to send customized letters & match anonymously.'
                : 'Sign in to continue to your Postman & letters.'}
            </Text>

            {feedback ? (
              <View
                style={[
                  styles.alert,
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

            <View style={styles.form}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                keyboardType="email-address"
                style={[
                  styles.input,
                  { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}
              />

              <Text style={[styles.label, { color: colors.text }]}>Password</Text>
              <View
                style={[
                  styles.passwordWrap,
                  { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                ]}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showPassword}
                  style={[styles.passwordInput, { color: colors.text }]}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                  style={styles.eyeBtn}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>

              {isSignUp ? (
                <>
                  <Text style={[styles.label, { color: colors.text }]}>Username</Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="your_username"
                    placeholderTextColor={colors.textSecondary}
                    autoCapitalize="none"
                    style={[
                      styles.input,
                      { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
                    ]}
                  />

                  <Text style={[styles.label, { color: colors.text }]}>Full Name (optional)</Text>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Your name"
                    placeholderTextColor={colors.textSecondary}
                    style={[
                      styles.input,
                      { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
                    ]}
                  />

                  <Text style={[styles.label, { color: colors.text }]}>Gender</Text>
                  <View style={styles.pillRow}>
                    {GENDERS.map((g) => {
                      const active = gender === g.value;
                      return (
                        <Pressable
                          key={g.value}
                          onPress={() => setGender(g.value)}
                          style={[
                            styles.pill,
                            {
                              backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                              borderColor: active ? colors.accent : colors.border,
                            },
                          ]}>
                          <Text style={{ color: active ? colors.accent : colors.textSecondary, fontWeight: '600' }}>
                            {g.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <View style={styles.row}>
                    <View style={styles.flex}>
                      <Text style={[styles.label, { color: colors.text }]}>Age</Text>
                      <TextInput
                        value={age}
                        onChangeText={setAge}
                        keyboardType="number-pad"
                        style={[
                          styles.input,
                          { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
                        ]}
                      />
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.label, { color: colors.text }]}>Country</Text>
                      <TextInput
                        value={country}
                        onChangeText={setCountry}
                        placeholder="India"
                        placeholderTextColor={colors.textSecondary}
                        style={[
                          styles.input,
                          { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
                        ]}
                      />
                    </View>
                  </View>

                  <Text style={[styles.label, { color: colors.text }]}>Looking For</Text>
                  <View style={styles.pillRow}>
                    {LOOKING_FOR.map((item) => {
                      const active = preferredGender === item.value;
                      return (
                        <Pressable
                          key={item.value}
                          onPress={() => setPreferredGender(item.value)}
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
                </>
              ) : null}

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                style={[styles.submitBtn, { backgroundColor: colors.accent, opacity: submitting ? 0.65 : 1 }]}>
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitText}>
                    {isSignUp ? 'Create Account' : 'Sign In'}
                  </Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => {
                  setIsSignUp((prev) => !prev);
                  setFeedback(null);
                }}
                style={styles.switchBtn}>
                <Text style={[styles.switchText, { color: colors.accent }]}>
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.three,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    gap: 8,
  },
  logoDot: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 8,
  },
  alert: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 6,
  },
  form: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14.5,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14.5,
  },
  eyeBtn: {
    padding: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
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
  submitBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  switchBtn: {
    marginTop: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
