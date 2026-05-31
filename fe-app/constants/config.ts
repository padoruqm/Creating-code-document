import { Platform } from 'react-native';

/**
 * API Base URL is read from EXPO_PUBLIC_API_URL.
 *
 * Local/EAS build example:
 *   EXPO_PUBLIC_API_URL=http://103.200.24.147:8082
 */
const envApiUrl = process.env.EXPO_PUBLIC_API_URL;

/** Platform fallback when EXPO_PUBLIC_API_URL is not provided. */
const defaultApiUrl = Platform.select({
	android: 'http://103.200.24.147:8082',
	ios: 'http://103.200.24.147:8082',
	default: 'http://103.200.24.147:8082',
});

export const Config = {
	/** Base URL of the .NET backend. */
	API_BASE_URL: envApiUrl || defaultApiUrl,

	/** Default request timeout in milliseconds. */
	REQUEST_TIMEOUT_MS: 600_000,

	// Storage keys.
	STORAGE_TOKEN_KEY: 'CDG_TOKEN',
	STORAGE_USER_KEY: 'CDG_USER',
	STORAGE_GUEST_KEY: 'CDG_GUEST_KEY',

	// AES encryption settings. Keep in sync with Encryp settings in appsettings.json.
	AES_KEY: '0123456789ABCDEF0123456789ABCDEF',
	AES_IV: '1234567890ABCDEF',

	// JWT settings.
	JWT_EXPIRES_HOURS: 8,

	// SignalR.
	SIGNALR_HUB_PATH: '/hubs/notification',
} as const;

