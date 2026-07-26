import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { apiFetch } from '@/lib/auth';
import type { TechPassData } from '@/lib/utils';

export default function CreateScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    designation: '',
    organization: '',
    expertise: '',
    instagram: '',
    linkedin: '',
    github: '',
    whatsapp: '',
    email: '',
  });

  const onSubmit = async () => {
    try {
      setLoading(true);
      const res = await apiFetch('/api/students', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          techpassId: 'temp', // API generates it
          createdAt: new Date().toISOString()
        })
      });

      if (res.ok) {
        router.replace('/profile');
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to save');
      }
    } catch (e) {
      alert('Error saving data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-[#1a1a1a]" contentContainerStyle={{ padding: 24, paddingBottom: 100 }}>
      <View className="mb-8 mt-12">
        <Text className="text-white text-3xl font-bold mb-2">Create TechPass</Text>
        <Text className="text-gray-400">Fill in your details to join the community.</Text>
      </View>

      <View className="space-y-4 gap-y-4">
        <View>
          <Text className="text-white font-medium mb-2">Name *</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="John Doe"
            placeholderTextColor="#666"
            value={form.name}
            onChangeText={t => setForm(f => ({ ...f, name: t }))}
          />
        </View>

        <View>
          <Text className="text-white font-medium mb-2">Designation *</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="Software Engineer"
            placeholderTextColor="#666"
            value={form.designation}
            onChangeText={t => setForm(f => ({ ...f, designation: t }))}
          />
        </View>

        <View>
          <Text className="text-white font-medium mb-2">Organization *</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="Company or College"
            placeholderTextColor="#666"
            value={form.organization}
            onChangeText={t => setForm(f => ({ ...f, organization: t }))}
          />
        </View>

        <View>
          <Text className="text-white font-medium mb-2">Expertise (comma separated)</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="React, Node.js, Design"
            placeholderTextColor="#666"
            value={form.expertise}
            onChangeText={t => setForm(f => ({ ...f, expertise: t }))}
          />
        </View>

        <View>
          <Text className="text-white font-medium mb-2">LinkedIn URL</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="https://linkedin.com/..."
            placeholderTextColor="#666"
            value={form.linkedin}
            onChangeText={t => setForm(f => ({ ...f, linkedin: t }))}
            autoCapitalize="none"
          />
        </View>
        
        <View>
          <Text className="text-white font-medium mb-2">GitHub URL</Text>
          <TextInput 
            className="bg-white/5 border border-white/10 rounded-xl p-4 text-white"
            placeholder="https://github.com/..."
            placeholderTextColor="#666"
            value={form.github}
            onChangeText={t => setForm(f => ({ ...f, github: t }))}
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity 
          onPress={onSubmit}
          disabled={loading}
          className={`bg-[#5ed29c] p-4 rounded-xl items-center mt-4 ${loading ? 'opacity-50' : ''}`}
        >
          {loading ? (
             <ActivityIndicator color="#000" />
          ) : (
             <Text className="text-black font-bold text-lg">Save TechPass</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
