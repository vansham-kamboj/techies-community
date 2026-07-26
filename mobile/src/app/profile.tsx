import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { apiFetch, deleteToken } from '@/lib/auth';
import type { TechPassData } from '@/lib/utils';

export default function ProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<TechPassData | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await apiFetch('/api/students');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        router.replace('/');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await deleteToken();
    router.replace('/');
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0a0a0a] items-center justify-center">
        <ActivityIndicator color="#5ed29c" />
      </View>
    );
  }

  if (!data) return null;

  return (
    <ScrollView className="flex-1 bg-[#0a0a0a]" contentContainerStyle={{ padding: 24, paddingBottom: 100 }}>
      <View className="flex-row justify-between items-center mb-8 mt-12">
        <Text className="text-white text-3xl font-bold">Profile</Text>
        <TouchableOpacity onPress={onLogout}>
          <Text className="text-red-400 font-medium">Logout</Text>
        </TouchableOpacity>
      </View>

      <View className="bg-[#5ed29c]/5 border border-[#5ed29c]/20 rounded-3xl p-6 relative overflow-hidden">
        <View className="absolute -top-12 -right-12 w-32 h-32 bg-[#5ed29c]/10 rounded-full blur-2xl" />
        <View className="absolute -bottom-12 -left-12 w-32 h-32 bg-[#5ed29c]/10 rounded-full blur-2xl" />
        
        <Text className="text-white/60 text-xs font-mono mb-2">ID: {data.techpassId}</Text>
        <Text className="text-white text-2xl font-bold mb-1">{data.name}</Text>
        <Text className="text-[#5ed29c] font-medium mb-4">{data.designation} @ {data.organization}</Text>
        
        {data.expertise && data.expertise.length > 0 && (
          <View className="flex-row flex-wrap gap-2 mb-4">
            {data.expertise.map((exp, i) => (
              <View key={i} className="bg-white/10 px-3 py-1 rounded-full border border-white/10">
                <Text className="text-white text-xs">{exp}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View className="mt-8 flex-row gap-4">
        <TouchableOpacity 
          className="flex-1 bg-white/10 py-4 rounded-xl items-center border border-white/20"
          onPress={() => router.push('/qr')}
        >
          <Text className="text-white font-medium">Show QR Code</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          className="flex-1 bg-white/10 py-4 rounded-xl items-center border border-white/20"
          onPress={() => router.push('/connections')}
        >
          <Text className="text-white font-medium">Scan Others</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
