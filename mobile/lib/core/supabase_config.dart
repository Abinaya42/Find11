import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseConfig {
  static const String _rawUrl = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: '',
  );
  static const String _rawAnonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: '',
  );

  static String get url {
    final trimmed = _rawUrl.trim().replaceAll(RegExp(r'/+$'), '');
    if (trimmed.isEmpty) return '';
    if (trimmed.startsWith('http://')) {
      final isLocal = RegExp(r'^http://(localhost|127\.0\.0\.1|10\.|192\.168\.)', caseSensitive: false)
          .hasMatch(trimmed);
      return isLocal ? trimmed : trimmed.replaceFirst('http://', 'https://');
    }
    return trimmed.startsWith('https://') ? trimmed : 'https://$trimmed';
  }

  static String get anonKey => _rawAnonKey.trim();

  static bool get isConfigured =>
      url.isNotEmpty &&
      anonKey.isNotEmpty &&
      !url.contains('your-project-ref') &&
      !anonKey.contains('your-supabase-anon-key');

  static SupabaseClient get client => Supabase.instance.client;
}
