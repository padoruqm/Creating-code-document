import { AppHeader } from '@/components/layout/AppHeader';
import { AppScreen } from '@/components/layout/AppScreen';
import { useScrollTopControl } from '@/components/layout/use-scroll-top-control';
import { AppDateField, AppSelectField, AppTextField } from '@/components/material';
import { Button } from '@/components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SaveAccountRequest } from '@/models/user';
import { userService } from '@/services/user.service';
import { useAuthStore } from '@/store/auth-store';
import { showError, showSuccess } from '@/utils/toast';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

function formatBirthday(value?: string) {
	if (!value) return '-';
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN');
}

export default function UserProfileScreen() {
	const scheme = useColorScheme() ?? 'dark';
	const C = Colors[scheme];
	const { scrollRef, handleScroll } = useScrollTopControl<any>();
	const { user, setUser, isLoggedIn } = useAuthStore();
	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const [form, setForm] = useState<SaveAccountRequest>({
		FullName: user?.FullName ?? '',
		Email: user?.Email ?? '',
		PhoneNumber: user?.PhoneNumber ?? '',
		Address: user?.Address ?? '',
		AvatarUrl: user?.AvatarUrl ?? '',
		Birthday: user?.Birthday ?? '',
		SexId: (user as any)?.SexId,
	});

	const initials = useMemo(() => {
		return (
			user?.FullName?.split(' ')
				.map((item) => item[0])
				.join('')
				.slice(0, 2)
				.toUpperCase() ||
			user?.UserName?.slice(0, 2).toUpperCase() ||
			'U'
		);
	}, [user]);

	const syncFormFromUser = () => {
		setForm({
			FullName: user?.FullName ?? '',
			Email: user?.Email ?? '',
			PhoneNumber: user?.PhoneNumber ?? '',
			Address: user?.Address ?? '',
			AvatarUrl: user?.AvatarUrl ?? '',
			Birthday: user?.Birthday ?? '',
			SexId: (user as any)?.SexId,
		});
	};

	const updateField = (key: keyof SaveAccountRequest) => (value: string) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};

	const startEdit = () => {
		syncFormFromUser();
		setIsEditing(true);
	};

	const cancelEdit = () => {
		syncFormFromUser();
		setIsEditing(false);
	};

	const handlePickAvatar = async () => {
		const result = await DocumentPicker.getDocumentAsync({
			type: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
			copyToCacheDirectory: true,
		});

		if (result.canceled || !result.assets?.length) {
			return;
		}

		const asset = result.assets[0];
		setIsUploading(true);
		const response = await userService.uploadAvatar(
			asset.uri,
			asset.name ?? 'avatar.jpg',
			asset.mimeType ?? 'image/jpeg',
		);
		setIsUploading(false);

		if (response.IsError || !response.Data) {
			showError(response.Message || 'Không thể upload ảnh.');
			return;
		}

		setForm((prev) => ({ ...prev, AvatarUrl: response.Data ?? '' }));
	};

	const handleSave = async () => {
		setIsSaving(true);
		const response = await userService.saveAccount(form);
		setIsSaving(false);

		if (response.IsError) {
			showError(response.Message || 'Cập nhật hồ sơ thất bại.');
			return;
		}

		setUser({
			...(user ?? {}),
			...(response.Data ?? {}),
			FullName: form.FullName,
			Email: form.Email,
			PhoneNumber: form.PhoneNumber,
			Address: form.Address,
			AvatarUrl: form.AvatarUrl,
			Birthday: form.Birthday,
			...(form.SexId !== undefined ? ({ SexId: form.SexId } as any) : {}),
		} as any);

		setIsEditing(false);
		showSuccess(response.Message || 'Cập nhật hồ sơ thành công.');
	};

	if (!isLoggedIn || !user) {
		return (
			<AppScreen>
				<AppHeader title='Profile' showBack />
				<View style={styles.centerEmpty}>
					<Ionicons name='lock-closed-outline' size={48} color={C.textMuted} />
					<Text style={[styles.emptyTitle, { color: C.text }]}>Bạn chưa đăng nhập</Text>
					<Text style={[styles.emptyDesc, { color: C.textMuted }]}>
						Vui lòng đăng nhập để xem nội dung và chỉnh sửa
					</Text>
					<Button label='Đăng nhập' onPress={() => router.push('/auth/login')} />
				</View>
			</AppScreen>
		);
	}

	return (
		<AppScreen>
			<AppHeader title='Thông tin cá nhân' showBack />
			<ScrollView
				ref={scrollRef}
				onScroll={handleScroll}
				scrollEventThrottle={16}
				contentContainerStyle={styles.scroll}
			>
				<View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
					<View style={styles.cover} />
					<View style={styles.heroContent}>
						{form.AvatarUrl ? (
							<Image source={{ uri: form.AvatarUrl }} style={styles.avatar} />
						) : (
							<View
								style={[
									styles.initials,
									{
										backgroundColor: C.primary + '22',
										borderColor: C.primary + '44',
									},
								]}
							>
								<Text style={[styles.initialsText, { color: C.primary }]}>
									{initials}
								</Text>
							</View>
						)}

						<View style={styles.heroText}>
							<Text style={[styles.heroName, { color: C.text }]}>
								{user.FullName || user.UserName}
							</Text>
							<Text style={[styles.heroSubline, { color: C.textMuted }]}>
								@{user.UserName} • {user.Email || '-'}
							</Text>
						</View>

						{!isEditing ? (
							<Button label='Chỉnh sửa hồ sơ' onPress={startEdit} size='sm' />
						) : null}
					</View>

					<View style={styles.pillRow}>
						<View style={[styles.pill, { backgroundColor: C.primary + '18' }]}>
							<Ionicons name='shield-checkmark-outline' size={14} color={C.primary} />
							<Text style={[styles.pillText, { color: C.primary }]}>
								{user.IsAdmin ? 'Quản trị viên' : 'Người dùng'}
							</Text>
						</View>
						<View style={[styles.pill, { backgroundColor: C.surface }]}>
							<Ionicons name='call-outline' size={14} color={C.textMuted} />
							<Text style={[styles.pillText, { color: C.text }]}>
								{user.PhoneNumber || 'Chưa cập nhật SDT'}
							</Text>
						</View>
						<View
							style={[
								styles.pill,
								{ backgroundColor: (user.IsLock ? C.error : C.success) + '18' },
							]}
						>
							<Ionicons
								name={
									user.IsLock ? 'lock-closed-outline' : 'checkmark-circle-outline'
								}
								size={14}
								color={user.IsLock ? C.error : C.success}
							/>
							<Text
								style={[
									styles.pillText,
									{ color: user.IsLock ? C.error : C.success },
								]}
							>
								{user.IsLock ? 'Đã khóa' : 'Đang hoạt động'}
							</Text>
						</View>
					</View>
				</View>

				{!isEditing ? (
					<>
						<View
							style={[
								styles.infoCard,
								{ backgroundColor: C.card, borderColor: C.border },
							]}
						>
							<Text style={[styles.sectionTitle, { color: C.text }]}>
								Thông tin cá nhân
							</Text>
							<View style={styles.infoList}>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Họ và tên
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.FullName || '-'}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Ngày sinh
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{formatBirthday(user.Birthday)}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Giới tính
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{(user as any)?.SexId === true
											? 'Nam'
											: (user as any)?.SexId === false
												? 'Nu'
												: '-'}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Địa chỉ
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.Address || 'Chưa cập nhật địa chỉ'}
									</Text>
								</View>
							</View>
						</View>

						<View
							style={[
								styles.infoCard,
								{ backgroundColor: C.card, borderColor: C.border },
							]}
						>
							<Text style={[styles.sectionTitle, { color: C.text }]}>
								Thông tin tài khoản
							</Text>
							<View style={styles.infoList}>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Tên đăng nhập
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.UserName}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Email
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.Email || '-'}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Số điện thoại
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.PhoneNumber || '-'}
									</Text>
								</View>
								<View style={styles.infoRow}>
									<Text style={[styles.infoLabel, { color: C.textMuted }]}>
										Trạng thái
									</Text>
									<Text style={[styles.infoValue, { color: C.text }]}>
										{user.IsLock ? 'Đã khóa' : 'Đang hoạt động'}
									</Text>
								</View>
							</View>
						</View>
					</>
				) : (
					<View
						style={[
							styles.editCard,
							{ backgroundColor: C.card, borderColor: C.border },
						]}
					>
						<Text style={[styles.sectionTitle, { color: C.text }]}>
							Chỉnh sửa hồ sơ
						</Text>

						<View style={styles.uploadRow}>
							{form.AvatarUrl ? (
								<Image
									source={{ uri: form.AvatarUrl }}
									style={styles.avatarSmall}
								/>
							) : (
								<View
									style={[
										styles.initialsSmall,
										{
											backgroundColor: C.primary + '22',
											borderColor: C.primary + '44',
										},
									]}
								>
									<Text style={[styles.initialsSmallText, { color: C.primary }]}>
										{initials}
									</Text>
								</View>
							)}

							<View style={{ flex: 1, gap: 8 }}>
								<Text style={[styles.uploadTitle, { color: C.text }]}>
									Ảnh đại diện
								</Text>
								<Button
									label={isUploading ? 'Đang upload...' : 'Chọn ảnh'}
									onPress={handlePickAvatar}
									variant='secondary'
									size='sm'
									disabled={isUploading}
								/>
							</View>
						</View>

						<AppTextField
							label='Họ và tên'
							value={form.FullName ?? ''}
							onChangeText={updateField('FullName')}
						/>
						<AppTextField
							label='Số điện thoại'
							value={form.PhoneNumber ?? ''}
							onChangeText={updateField('PhoneNumber')}
							keyboardType='phone-pad'
						/>
						<AppTextField
							label='Email'
							value={form.Email ?? ''}
							onChangeText={updateField('Email')}
							keyboardType='email-address'
							autoCapitalize='none'
						/>
						<AppDateField
							label='Ngày sinh'
							value={form.Birthday ?? null}
							onChange={(value) =>
								setForm((prev) => ({ ...prev, Birthday: value ?? '' }))
							}
						/>
						<AppSelectField
							label='Giới tính'
							value={form.SexId ?? null}
							onChange={(value) =>
								setForm((prev) => ({ ...prev, SexId: value ?? undefined }))
							}
							options={[
								{ label: 'Nam', value: true },
								{ label: 'Nữ', value: false },
							]}
							clearable
							emptyLabel='Chưa chọn giới tính'
						/>
						<AppTextField
							label='Địa chỉ'
							value={form.Address ?? ''}
							onChangeText={updateField('Address')}
							multiline
							style={{ minHeight: 90 }}
						/>

						<View style={styles.editActions}>
							<Button
								label='Hủy'
								onPress={cancelEdit}
								variant='secondary'
								style={{ flex: 1 }}
							/>
							<Button
								label='Lưu thay đổi'
								onPress={handleSave}
								loading={isSaving}
								style={{ flex: 1 }}
							/>
						</View>
					</View>
				)}
			</ScrollView>
		</AppScreen>
	);
}

const styles = StyleSheet.create({
	scroll: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.xl },
	centerEmpty: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
		padding: Spacing.xl,
		gap: 12,
	},
	emptyTitle: { fontSize: FontSize.lg, fontWeight: '800' },
	emptyDesc: { fontSize: FontSize.sm, textAlign: 'center', lineHeight: 20 },
	heroCard: { borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden' },
	cover: { height: 88, backgroundColor: '#163A71' },
	heroContent: {
		paddingHorizontal: Spacing.md,
		paddingBottom: Spacing.md,
		marginTop: -30,
		alignItems: 'center',
		gap: 10,
	},
	avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 3, borderColor: '#fff' },
	initials: {
		width: 88,
		height: 88,
		borderRadius: 44,
		borderWidth: 3,
		borderColor: '#fff',
		alignItems: 'center',
		justifyContent: 'center',
	},
	initialsText: { fontSize: 28, fontWeight: '800' },
	heroText: { alignItems: 'center', gap: 4 },
	heroName: { fontSize: FontSize.xl, fontWeight: '800' },
	heroSubline: { fontSize: FontSize.sm, textAlign: 'center' },
	pillRow: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
		paddingHorizontal: Spacing.md,
		paddingBottom: Spacing.md,
	},
	pill: {
		borderRadius: Radius.full,
		paddingHorizontal: 10,
		paddingVertical: 8,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	pillText: { fontSize: FontSize.xs, fontWeight: '700' },
	infoCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
	sectionTitle: { fontSize: FontSize.md, fontWeight: '800' },
	infoList: { gap: 12 },
	infoRow: { gap: 4 },
	infoLabel: {
		fontSize: FontSize.xs,
		fontWeight: '700',
		textTransform: 'uppercase',
		letterSpacing: 0.5,
	},
	infoValue: { fontSize: FontSize.sm, lineHeight: 20 },
	editCard: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.md, gap: Spacing.md },
	uploadRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
	avatarSmall: { width: 72, height: 72, borderRadius: 36 },
	initialsSmall: {
		width: 72,
		height: 72,
		borderRadius: 36,
		borderWidth: 1,
		alignItems: 'center',
		justifyContent: 'center',
	},
	initialsSmallText: { fontSize: 24, fontWeight: '800' },
	uploadTitle: { fontSize: FontSize.sm, fontWeight: '700' },
	editActions: { flexDirection: 'row', gap: 12 },
});
