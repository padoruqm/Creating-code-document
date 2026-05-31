import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native-paper';

import { AuthFormCard } from '@/components/auth/AuthFormCard';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { AuthShell } from '@/components/auth/AuthShell';
import { AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth.service';

type Step = 'email' | 'otp' | 'reset' | 'completed';
type StatusVariant = 'error' | 'success';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/;

export default function ForgotPasswordScreen() {
  const scheme = useColorScheme() ?? 'dark';
  const C = Colors[scheme];

  const [step, setStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [expiredAt, setExpiredAt] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [statusVariant, setStatusVariant] = useState<StatusVariant>('success');

  const clearStatus = () => setStatusMessage('');
  const showError = (message: string) => {
    setStatusVariant('error');
    setStatusMessage(message);
  };
  const showSuccess = (message: string) => {
    setStatusVariant('success');
    setStatusMessage(message);
  };

  const headerContent = useMemo(() => {
    switch (step) {
      case 'otp':
        return {
          title: 'XÁC THỰC MÃ OTP',
          subtitle: 'Nhập 6 chữ số được gửi tới email để tiếp tục',
        };
      case 'reset':
        return {
          title: 'TẠO MẬT KHẨU MỚI',
          subtitle: 'Hoàn tất khôi phục tài khoản với mật khẩu mới',
        };
      case 'completed':
        return {
          title: 'CẬP NHẬT THÀNH CÔNG',
          subtitle: 'Bạn có thể đăng nhập lại với mật khẩu mới',
        };
      default:
        return {
          title: 'QUÊN MẬT KHẨU',
          subtitle: 'Nhập email tài khoản để nhận mã OTP khôi phục',
        };
    }
  }, [step]);

  const formattedExpiredAt = useMemo(() => {
    if (!expiredAt) {
      return '';
    }

    return new Date(expiredAt).toLocaleString('vi-VN');
  }, [expiredAt]);

  const sendOtp = async () => {
    clearStatus();

    if (!email.trim()) {
      showError('Email không được bỏ trống.');
      return;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      showError('Email không đúng định dạng.');
      return;
    }

    setLoading(true);
    const res = await authService.forgotPassword(email.trim());
    setLoading(false);

    if (res.IsError) {
      showError(res.Message || 'Không thể gửi mã OTP.');
      return;
    }

    setOtp('');
    setNewPass('');
    setConfirmPass('');
    setResetToken('');
    setExpiredAt('');
    setStep('otp');
    showSuccess(res.Message || 'Mã OTP đã được gửi tới email của bạn.');
  };

  const verifyOtp = async () => {
    clearStatus();

    if (!OTP_REGEX.test(otp.trim())) {
      showError('Ma OTP phai gom dung 6 chu so.');
      return;
    }

    setLoading(true);
    const res = await authService.verifyOtp(email.trim(), otp.trim());
    setLoading(false);

    if (res.IsError || !res.Data) {
      showError(res.Message || 'Xác thực OTP thất bại.');
      return;
    }

    setResetToken(res.Data.ResetToken);
    setExpiredAt(res.Data.ExpiredAt || '');
    setStep('reset');
    showSuccess(res.Message || 'Xác thực OTP thành công.');
  };

  const resetPassword = async () => {
    clearStatus();

    if (!PASSWORD_REGEX.test(newPass)) {
      showError('Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.');
      return;
    }

    if (newPass !== confirmPass) {
      showError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (!resetToken) {
      showError('Phiên đặt lại mật khẩu không hợp lệ. Vui lòng xác thực OTP lại.');
      return;
    }

    setLoading(true);
    const res = await authService.resetPassword(email.trim(), resetToken, newPass, confirmPass);
    setLoading(false);

    if (res.IsError) {
      showError(res.Message || 'Cập nhật mật khẩu thất bại.');
      return;
    }

    setStep('completed');
    setOtp('');
    setNewPass('');
    setConfirmPass('');
    setResetToken('');
    showSuccess(res.Message || 'Đặt lại mật khẩu thành công.');
  };

  const resendOtp = () => {
    setStep('email');
    setOtp('');
    setNewPass('');
    setConfirmPass('');
    setResetToken('');
    setExpiredAt('');
    sendOtp();
  };

  const backToEmailStep = () => {
    clearStatus();
    setStep('email');
    setOtp('');
    setNewPass('');
    setConfirmPass('');
    setResetToken('');
    setExpiredAt('');
  };

  const renderStatus = () => {
    if (!statusMessage) {
      return null;
    }

    const isError = statusVariant === 'error';
    return (
      <View
        style={[
          styles.statusBox,
          {
            backgroundColor: isError ? C.error + '14' : C.success + '14',
            borderColor: isError ? C.error + '40' : C.success + '40',
          },
        ]}
      >
        <Text style={[styles.statusText, { color: isError ? C.error : C.success }]}>{statusMessage}</Text>
      </View>
    );
  };

  return (
    <AuthShell>
      <AuthHeader title={headerContent.title} subtitle={headerContent.subtitle} />

      {step !== 'completed' ? (
        <View style={styles.steps}>
          {[
            { key: 'email', label: 'Email' },
            { key: 'otp', label: 'OTP' },
            { key: 'reset', label: 'Mật khẩu mới' },
          ].map((item, index) => {
            const order = ['email', 'otp', 'reset'];
            const currentIndex = order.indexOf(step);
            const itemIndex = order.indexOf(item.key);
            const isActive = currentIndex === itemIndex;
            const isDone = currentIndex > itemIndex;

            return (
              <View key={item.key} style={styles.stepItem}>
                <View
                  style={[
                    styles.stepDot,
                    {
                      backgroundColor: isActive || isDone ? C.primary : C.border,
                    },
                  ]}
                >
                  <Text style={styles.stepDotText}>{index + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, { color: isActive ? C.text : C.textMuted }]}>{item.label}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      <AuthFormCard>
        {renderStatus()}

        {step === 'email' ? (
          <>
            <AppTextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Nhập email khôi phục"
            />

            <Button label="Gửi OTP" onPress={sendOtp} loading={loading} fullWidth />

            <TouchableOpacity style={styles.centerLink} onPress={() => router.push('/auth/login')}>
              <Text style={[styles.linkText, { color: C.primary }]}>Quay lại đăng nhập</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 'otp' ? (
          <>
            <View style={[styles.infoPanel, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={[styles.infoLabel, { color: C.textMuted }]}>Email xác thực</Text>
              <Text style={[styles.infoValue, { color: C.text }]}>{email}</Text>
              <Text style={[styles.infoMeta, { color: C.textMuted }]}>
                Mã OTP gồm 6 chữ số đã được gửi tới email này.
              </Text>
            </View>

            <AppTextField
              label="Ma OTP"
              value={otp}
              onChangeText={setOtp}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="______"
              style={{ letterSpacing: 6 }}
            />

            <View style={styles.actionRow}>
              <View style={styles.actionCol}>
                <Button label="Xác thực OTP" onPress={verifyOtp} loading={loading} fullWidth />
              </View>
              <View style={styles.actionCol}>
                <Button label="Gửi lại OTP" onPress={resendOtp} variant="secondary" fullWidth />
              </View>
            </View>

            <TouchableOpacity style={styles.centerLink} onPress={backToEmailStep}>
              <Text style={[styles.linkText, { color: C.primary }]}>Đổi email khôi phục</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 'reset' ? (
          <>
            <View style={[styles.infoPanel, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={[styles.infoLabel, { color: C.textMuted }]}>Email đã xác thực</Text>
              <Text style={[styles.infoValue, { color: C.text }]}>{email}</Text>
              {formattedExpiredAt ? (
                <Text style={[styles.infoMeta, { color: C.textMuted }]}>
                  Phiên đặt lại mật khẩu hết hạn lúc {formattedExpiredAt}.
                </Text>
              ) : null}
            </View>

            <AppTextField
              label="Mật khẩu mới"
              value={newPass}
              onChangeText={setNewPass}
              placeholder="Nhập mật khẩu mới"
              secureTextEntry={!showNewPass}
              right={(
                <TextInput.Icon
                  icon={showNewPass ? 'eye-off-outline' : 'eye-outline'}
                  forceTextInputFocus={false}
                  onPress={() => setShowNewPass((prev) => !prev)}
                />
              )}
            />

            <AppTextField
              label="Xác nhận mật khẩu"
              value={confirmPass}
              onChangeText={setConfirmPass}
              placeholder="Nhập lại mật khẩu mới"
              secureTextEntry={!showConfirmPass}
              right={(
                <TextInput.Icon
                  icon={showConfirmPass ? 'eye-off-outline' : 'eye-outline'}
                  forceTextInputFocus={false}
                  onPress={() => setShowConfirmPass((prev) => !prev)}
                />
              )}
            />

            <Text style={[styles.passwordHint, { color: C.textMuted }]}>
              Mật khẩu cần tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
            </Text>

            <View style={styles.actionRow}>
              <View style={styles.actionCol}>
                <Button label="Cập nhật mật khẩu" onPress={resetPassword} loading={loading} fullWidth />
              </View>
              <View style={styles.actionCol}>
                <Button label="Yeu cau OTP moi" onPress={resendOtp} variant="secondary" fullWidth />
              </View>
            </View>

            <TouchableOpacity style={styles.centerLink} onPress={backToEmailStep}>
              <Text style={[styles.linkText, { color: C.primary }]}>Đổi email khôi phục</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 'completed' ? (
          <View style={styles.completeWrap}>
            <View style={[styles.completeIcon, { backgroundColor: C.success + '18' }]}>
              <Ionicons name="checkmark" size={28} color={C.success} />
            </View>
            <Text style={[styles.completeTitle, { color: C.text }]}>Khôi phục tài khoản hoàn tất</Text>
            <Text style={[styles.completeText, { color: C.textMuted }]}>
              Đăng nhập lại để tiếp tục sử dụng hệ thống với mật khẩu mới.
            </Text>
            <Button label="Đăng nhập" onPress={() => router.replace('/auth/login')} fullWidth />
          </View>
        ) : null}
      </AuthFormCard>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  steps: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  stepDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: '800',
  },
  stepLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusBox: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  statusText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    lineHeight: 20,
  },
  infoPanel: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 6,
  },
  infoLabel: {
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  infoMeta: {
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionCol: {
    flex: 1,
  },
  centerLink: {
    alignSelf: 'center',
  },
  linkText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
  passwordHint: {
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  completeWrap: {
    alignItems: 'center',
    gap: 14,
  },
  completeIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTitle: {
    fontSize: FontSize.xl,
    fontWeight: '800',
    textAlign: 'center',
  },
  completeText: {
    fontSize: FontSize.sm,
    lineHeight: 20,
    textAlign: 'center',
  },
});
