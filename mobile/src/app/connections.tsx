import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sanitizeTechPassData, TechPassData } from '@/lib/utils';

export default function ConnectionsScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [connections, setConnections] = useState<TechPassData[]>([]);

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    const saved = await AsyncStorage.getItem('techies_connections');
    if (saved) {
      try {
        setConnections(JSON.parse(saved));
      } catch (e) {
        // ignore
      }
    }
  };

  const addConnection = async (data: TechPassData) => {
    setConnections(prev => {
      if (prev.some(c => c.techpassId === data.techpassId)) {
        return prev;
      }
      const newConns = [{ ...data, scannedAt: new Date().toISOString() }, ...prev];
      AsyncStorage.setItem('techies_connections', JSON.stringify(newConns));
      return newConns;
    });
    setScannerOpen(false);
    alert(`Scanned ${data.name || 'contact'} successfully!`);
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    try {
      if (data.startsWith("https://wa.me/")) {
        const waNumber = data.replace("https://wa.me/", "");
        addConnection({
          techpassId: `LEGACY-${Date.now()}`,
          name: "Legacy Contact",
          designation: "",
          organization: "",
          expertise: [],
          instagram: "",
          linkedin: "",
          github: "",
          whatsapp: waNumber,
          email: "",
          createdAt: new Date().toISOString(),
        } as TechPassData);
        return;
      }

      const rawData = JSON.parse(data);
      const parsed = sanitizeTechPassData(rawData);
      
      if (parsed && parsed.techpassId) {
        addConnection(parsed);
      } else {
        throw new Error("Invalid format");
      }
    } catch (e) {
      alert('Invalid QR Code detected.');
      setScannerOpen(false);
    }
  };

  if (scannerOpen) {
    if (!permission) {
      return <View className="flex-1 bg-black" />;
    }
    if (!permission.granted) {
      return (
        <View className="flex-1 bg-black items-center justify-center p-6">
          <Text className="text-white text-center mb-4">We need your permission to show the camera</Text>
          <TouchableOpacity onPress={requestPermission} className="bg-[#5ed29c] px-6 py-3 rounded-xl">
             <Text className="text-black font-bold">Grant Permission</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setScannerOpen(false)} className="mt-4">
             <Text className="text-white/60 font-bold">Cancel</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View className="flex-1 bg-black">
        <CameraView 
          style={StyleSheet.absoluteFillObject} 
          facing="back"
          onBarcodeScanned={handleBarcodeScanned}
        />
        <View className="absolute top-12 left-6">
           <TouchableOpacity 
             onPress={() => setScannerOpen(false)}
             className="bg-black/50 p-4 rounded-full"
           >
             <Text className="text-white font-bold">Close</Text>
           </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#0a0a0a]">
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>
        <View className="flex-row justify-between items-center mb-8 mt-12">
          <Text className="text-white text-3xl font-bold">Connections</Text>
          <Text className="text-[#5ed29c] font-medium">{connections.length}</Text>
        </View>

        {connections.length === 0 ? (
          <View className="py-20 items-center">
             <Text className="text-white/40 text-center text-lg">No connections yet.</Text>
             <Text className="text-white/40 text-center text-sm">Scan someone's TechPass to connect.</Text>
          </View>
        ) : (
          <View className="space-y-4 gap-y-4">
            {connections.map((c, i) => (
              <View key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <Text className="text-white font-bold text-lg mb-1">{c.name}</Text>
                <Text className="text-[#5ed29c] mb-2">{c.designation} @ {c.organization}</Text>
                
                {/* Contact info row */}
                <View className="flex-row gap-2 mt-2">
                  {c.email && (
                    <Text className="text-white/60 text-xs">{c.email}</Text>
                  )}
                  {c.whatsapp && (
                    <Text className="text-white/60 text-xs">WA: {c.whatsapp}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Floating Scan Button matching web requirements */}
      <TouchableOpacity 
        onPress={() => setScannerOpen(true)}
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-[#5ed29c] items-center justify-center shadow-[0_4px_24px_rgba(94,210,156,0.3)] z-40"
      >
        <Text className="text-black font-bold text-xl">+</Text>
      </TouchableOpacity>
    </View>
  );
}
