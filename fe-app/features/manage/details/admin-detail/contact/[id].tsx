import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { AppScreen } from '@/components/layout/AppScreen';
import { AppHeader } from '@/components/layout/AppHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LoadingView } from '@/components/ui/LoadingView';
import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { SysContact } from '@/models/contact';
import { contactService } from '@/services/contact.service';

const CONTACT_TOPICS: Record<number, string> = {
	1: 'Hỗ trợ kỹ thuật',
	2: 'Tư vấn sản phẩm',
	3: 'Hợp tác kinh doanh',
	4: 'Phản hồi / Góp ý',
	5: 'Khác',
};

function InfoRow({
	label,
	value,
	labelColor,
	valueColor,
}: {
	label: string;
	value?: string | number | null;
	labelColor: string;
	valueColor: string;
}) {
	return (
		<View style={styles.infoRow}>
			<Text style={[styles.infoLabel, { color: labelColor }]}>{label}</Text>
			<Text style={[styles.infoValue, { color: valueColor }]}>{value || '-'}</Text>
		</View>
	);
}

export default function AdminContactDetailScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const scheme = useColorScheme() ?? 'dark';
	const C = Colors[scheme];
	const [loading, setLoading] = useState(true);
	const [showDelete, setShowDelete] = useState(false);
	const [contact, setContact] = useState<SysContact | null>(null);

	useEffect(() => {
		const load = async () => {
			setLoading(true);
			const response = await contactService.getContactById(id);
			if (!response.IsError && response.Data) {
				setContact(response.Data);
			} else {
				Alert.alert('Lỗi', response.Message || 'Không thể tải liên hệ.');
			}
			setLoading(false);
		};

		load();
	}, [id]);

	const handleDelete = async () => {
		const response = await contactService.deleteContact(id);
		setShowDelete(false);

		if (response.IsError) {
			Alert.alert('Lỗi', response.Message || 'Không thể xóa liên hệ.');
			return;
		}

		Alert.alert('Thành công', response.Message || 'Đã xóa liên hệ.', [
			{ text: 'OK', onPress: () => router.back() },
		]);
	};

	if (loading || !contact) {
		return (
			<AppScreen>
				<LoadingView message='Đang tải liên hệ...' />
			</AppScreen>
		);
	}

	return (
		<AppScreen>
			<AppHeader title='Chi tiết liên hệ' showBack />
			<ScrollView contentContainerStyle={styles.scroll}>
				<View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
					<Text style={[styles.title, { color: C.text }]}>
						{contact.FullName || 'Liên hệ'}
					</Text>
					<InfoRow
						label='Email'
						value={contact.Email}
						labelColor={C.textMuted}
						valueColor={C.text}
					/>
					<InfoRow
						label='Số điện thoại'
						value={contact.PhoneNumber}
						labelColor={C.textMuted}
						valueColor={C.text}
					/>
					<InfoRow
						label='Chu de'
						value={
							contact.Topic
								? (CONTACT_TOPICS[contact.Topic] ?? `Chu de ${contact.Topic}`)
								: '-'
						}
						labelColor={C.textMuted}
						valueColor={C.text}
					/>
					<InfoRow
						label='Nội dung'
						value={contact.Content}
						labelColor={C.textMuted}
						valueColor={C.text}
					/>
					<Button
						label='Xóa liên hệ'
						onPress={() => setShowDelete(true)}
						variant='danger'
						fullWidth
					/>
				</View>
			</ScrollView>

			<ConfirmDialog
				visible={showDelete}
				title='Xóa liên hệ?'
				message='Hành động này không thể hoàn tác.'
				onConfirm={handleDelete}
				onCancel={() => setShowDelete(false)}
				danger
			/>
		</AppScreen>
	);
}

const styles = StyleSheet.create({
	scroll: {
		padding: Spacing.md,
		paddingBottom: Spacing.xl,
	},
	card: {
		borderRadius: Radius.lg,
		borderWidth: 1,
		padding: Spacing.md,
		gap: Spacing.md,
	},
	title: {
		fontSize: FontSize.lg,
		fontWeight: '700',
	},
	infoRow: {
		gap: 4,
	},
	infoLabel: {
		fontSize: FontSize.xs,
		fontWeight: '700',
		opacity: 0.8,
	},
	infoValue: {
		fontSize: FontSize.sm,
		lineHeight: 20,
	},
});
