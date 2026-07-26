import { View, Text, TouchableOpacity, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-auth-session/elements/WebBrowser';
import { saveToken, apiFetch, getToken, deleteToken } from '@/lib/auth';

WebBrowser.maybeCompleteAuthSession();

export default function LandingScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hasTechPass, setHasTechPass] = useState(false);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = await getToken();
    if (token) {
      try {
        const res = await apiFetch('/api/students');
        if (res.ok) {
          setHasTechPass(true);
        }
      } catch (e) {
        // failed
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      handleGoogleLogin(id_token);
    }
  }, [response]);

  const handleGoogleLogin = async (idToken: string) => {
    try {
      setLoading(true);
      const res = await fetch(process.env.EXPO_PUBLIC_API_URL + '/api/auth/mobile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      
      if (data.sessionToken) {
        await saveToken(data.sessionToken);
        // Check if user already has a techpass
        const profileRes = await apiFetch('/api/students');
        if (profileRes.ok) {
          router.push('/profile');
        } else {
          router.push('/create');
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const onClaimPress = async () => {
    const token = await getToken();
    if (token) {
      if (hasTechPass) {
        router.push('/profile');
      } else {
        router.push('/create');
      }
    } else {
      promptAsync();
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-[#0a0a0a] items-center justify-center">
        <ActivityIndicator color="#5ed29c" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-[#0a0a0a]" contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Navbar */}
      <View className="flex-row items-center justify-between p-6 border-b border-white/10">
        <Text className="text-white text-xl font-bold tracking-tighter">Techies</Text>
        <TouchableOpacity 
          onPress={onClaimPress}
          className="bg-white/10 px-4 py-2 rounded-full border border-white/20"
        >
          <Text className="text-white font-medium text-sm">
            {hasTechPass ? 'Profile' : 'Claim TechPass'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Hero */}
      <View className="px-6 py-12 items-center">
        <Text className="text-[#5ed29c] font-medium mb-4 text-center">JOIN THE COMMUNITY</Text>
        <Text className="text-white text-5xl font-bold text-center leading-[56px] mb-6">
          Building the{'\n'}future together
        </Text>
        <Text className="text-gray-400 text-center text-lg mb-10 max-w-[300px]">
          Your TechPass is your digital identity in the Techies community.
        </Text>
        <TouchableOpacity 
          onPress={onClaimPress}
          className="bg-[#5ed29c] px-8 py-4 rounded-full w-full max-w-[300px]"
        >
          <Text className="text-black font-bold text-center text-lg">
            {hasTechPass ? 'View Your TechPass' : 'Claim TechPass ->'}
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Visual Placeholder for TechPass */}
      <View className="px-6 py-8 items-center">
         <View className="w-full max-w-[320px] aspect-[9/14] bg-white/5 border border-white/10 rounded-3xl overflow-hidden relative justify-center items-center">
            <View className="absolute inset-0 bg-[#5ed29c]/10" />
            <Text className="text-white/40 font-bold text-xl">TechPass Preview</Text>
         </View>
      </View>
    </ScrollView>
  );
}
