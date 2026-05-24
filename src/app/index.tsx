import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import {
  fetchAllMetals,
  METALS,
  MetalData,
  MetalKey,
  priceToMetalData,
} from "../services/metalApi";
import MetalCard from "../component/metalCard";

interface CardState {
  loading: boolean;
  error: string | null;
  data: MetalData | null;
}

type AllStates = Record<MetalKey, CardState>;

const init = (): AllStates =>
  Object.fromEntries(
    METALS.map((m) => [m.key, { loading: true, error: null, data: null }]),
  ) as AllStates;

const STAGGER: Record<MetalKey, number> = {
  gold: 0,
  silver: 300,
  platinum: 600,
  palladium: 900,
};

export default function HomeScreen() {
  const router = useRouter();
  const [states, setStates] = useState<AllStates>(init());
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchAll = useCallback(async () => {
    setLastUpdated(new Date());
    // Set all to loading without wiping existing data
    setStates((prev) => {
      const next = { ...prev };
      METALS.forEach((m) => {
        next[m.key] = { ...next[m.key], loading: true, error: null };
      });
      return next;
    });

    try {
      const prices = await fetchAllMetals();
      METALS.forEach((m) => {
        setTimeout(() => {
          setStates((prev) => ({
            ...prev,
            [m.key]: {
              loading: false,
              error: null,
              data: priceToMetalData(m.key, prices[m.key]),
            },
          }));
        }, STAGGER[m.key]);
      });
    } catch (err: any) {
      setStates((prev) => {
        const next = { ...prev };
        METALS.forEach((m) => {
          next[m.key] = {
            ...next[m.key],
            loading: false,
            error: err.message ?? "Failed to load",
          };
        });
        return next;
      });
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const intervalId = setInterval(fetchAll, 6000000);
    return () => clearInterval(intervalId);
  }, [fetchAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAll();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const allDone = METALS.every((m) => !states[m.key].loading);
  const anyError = METALS.some((m) => !!states[m.key].error);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Precious Metals</Text>
          <Text style={styles.subtitle}>
            Live · INR ·{" "}
            {lastUpdated.toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={onRefresh}
          disabled={!allDone || refreshing}
        >
          <Text
            style={[
              styles.refreshIcon,
              (!allDone || refreshing) && { opacity: 0.3 },
            ]}
          >
            ⟳
          </Text>
        </TouchableOpacity>
      </View>

      {anyError && allDone && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠️ Failed to fetch prices.</Text>
          <TouchableOpacity onPress={fetchAll}>
            <Text style={styles.errorRetry}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#F4A820"
            colors={["#F4A820"]}
          />
        }
      >
        {METALS.map((metal) => (
          <MetalCard
            key={metal.key}
            metal={metal}
            data={states[metal.key].data}
            loading={states[metal.key].loading}
            error={states[metal.key].error}
            onPress={() => router.push(`/metal/${metal.key}`)}
            onRetry={fetchAll}
          />
        ))}

        <Text style={styles.footer}>
          Prices in INR · troy oz · Pull to refresh
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D1117" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#ffffff0C",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#F0F0F0",
    letterSpacing: -0.3,
  },
  subtitle: { fontSize: 12, color: "#555", marginTop: 2 },
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1A1F2B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ffffff10",
  },
  refreshIcon: { fontSize: 22, color: "#F4A820" },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#EF444420",
    borderBottomWidth: 1,
    borderBottomColor: "#EF444440",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  errorBannerText: { color: "#FCA5A5", fontSize: 12 },
  errorRetry: { color: "#F4A820", fontSize: 12, fontWeight: "700" },
  scroll: { padding: 16, paddingBottom: 40 },
  footer: { textAlign: "center", color: "#333", fontSize: 11, marginTop: 4 },
});
