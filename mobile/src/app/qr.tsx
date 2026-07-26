import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import QRCode from 'react-native-qrcode-svg';
import { apiFetch } from '@/lib/auth';
import type { TechPassData } from '@/lib/utils';

export default function QRScreen() {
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
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#1a1a1a] items-center justify-center p-6">
        <ActivityIndicator color="#5ed29c" />
      </View>
    );
  }

  if (!data) return null;

  const qrValue = JSON.stringify(data);

  return (
    <View className="flex-1 bg-[#1a1a1a] items-center justify-center p-6">
      <View className="bg-white p-6 rounded-3xl mb-8 items-center justify-center shadow-lg">
        <QRCode 
          value={qrValue} 
          size={250}
          color="#000"
          backgroundColor="#fff"
        />
      </View>
      
      <Text className="text-white text-2xl font-bold mb-2 text-center">{data.name}</Text>
      <Text className="text-[#5ed29c] font-medium mb-8 text-center">{data.designation}</Text>

      <TouchableOpacity 
        onPress={() => router.back()}
        className="bg-white/10 px-8 py-4 rounded-full border border-white/20"
      >
        <Text className="text-white font-medium">Close</Text>
      </TouchableOpacity>
    </View>
  );
}
