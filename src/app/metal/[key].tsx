import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  fetchAllMetals,
  METALS,
  priceToMetalData,
  MetalData,
  MetalKey,
} from "../../services/metalApi";

function Row({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>
        {value}
      </Text>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

export default function DetailScreen() {
  const router = useRouter();
  const { key, initialData } = useLocalSearchParams();
  const metalKey = key as MetalKey;
  const metal = METALS.find((m) => m.key === metalKey);
  const parsedInitialData = initialData
    ? (JSON.parse(initialData as string) as MetalData)
    : null;
  const [data, setData] = useState<MetalData | null>(parsedInitialData);
  const [loading, setLoading] = useState(!parsedInitialData);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const prices = await fetchAllMetals();
      const fresh = priceToMetalData(metalKey, prices[metalKey]);
      setData(fresh);
    } catch (err: any) {
      setError(err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!parsedInitialData) fetchData();
  }, []);

  if (!metal) {
    return (
      <View style={[styles.centered, { backgroundColor: "#0D1117" }]}>
        <Text style={styles.errorMsg}>Metal not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isPositive = data ? data.change_pct >= 0 : true;
  const changeColor = isPositive ? "#22C55E" : "#EF4444";

  return (
    <View style={[styles.container, { backgroundColor: "#0D1117" }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0D1117" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.topMeta}>
          <Text style={[styles.topTitle, { color: metal.color }]}>
            {metal.icon} {metal.label}
          </Text>
          <Text style={styles.topSymbol}>{metal.symbol}</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshSmall}
          onPress={() => fetchData(true)}
          disabled={loading || refreshing}
        >
          <Text style={{ color: metal.color, fontSize: 18 }}>⟳</Text>
        </TouchableOpacity>
      </View>

      {/* Body */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={metal.color} size="large" />
          <Text style={[styles.loadingMsg, { color: metal.color + "AA" }]}>
            Fetching {metal.label} data…
          </Text>
        </View>
      ) : error && !data ? (
        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>⚠️</Text>
          <Text style={styles.errorMsg}>{error}</Text>
          <TouchableOpacity
            style={[styles.retryBtn, { borderColor: metal.color }]}
            onPress={() => fetchData()}
          >
            <Text style={[styles.retryText, { color: metal.color }]}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : data ? (
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero price block */}
          <View
            style={[
              styles.heroBlock,
              { backgroundColor: metal.bg, borderColor: metal.color + "44" },
            ]}
          >
            {refreshing && (
              <View style={styles.refreshingBadge}>
                <ActivityIndicator color={metal.color} size="small" />
                <Text
                  style={{
                    color: metal.color + "AA",
                    fontSize: 11,
                    marginLeft: 6,
                  }}
                >
                  Updating…
                </Text>
              </View>
            )}
            {error && (
              <Text style={styles.staleWarning}>
                ⚠️ Showing cached data · {error}
              </Text>
            )}
            <Text style={styles.heroPrice}>
              $
              {data.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </Text>
            <Text style={styles.heroUnit}>USD / troy ounce</Text>
            <View
              style={[
                styles.changePill,
                { backgroundColor: changeColor + "22" },
              ]}
            >
              <Text style={[styles.changeVal, { color: changeColor }]}>
                {isPositive ? "+" : ""}
                {data.change.toFixed(2)} ({isPositive ? "+" : ""}
                {data.change_pct.toFixed(2)}%)
              </Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveLabel}>LIVE · {data.time}</Text>
            </View>
          </View>

          {/* Today's trading */}
          <Section title="Today's Trading">
            <Row label="Date" value={data.date} />
            <Row label="Time (Last Update)" value={data.time} />
            <Row label="Open" value={`$${data.open.toLocaleString()}`} />
            <Row
              label="Day High"
              value={`$${data.high.toLocaleString()}`}
              valueColor="#22C55E"
            />
            <Row
              label="Day Low"
              value={`$${data.low.toLocaleString()}`}
              valueColor="#EF4444"
            />
          </Section>

          {/* Previous session */}
          <Section title="Previous Session">
            <Row
              label="Previous Close"
              value={`$${data.prev_close.toLocaleString()}`}
            />
            <Row
              label="Change from Close"
              value={`${isPositive ? "+" : ""}$${data.change.toFixed(2)}`}
              valueColor={changeColor}
            />
            <Row
              label="% Change"
              value={`${isPositive ? "+" : ""}${data.change_pct.toFixed(2)}%`}
              valueColor={changeColor}
            />
          </Section>

          {/* Price per gram (carat breakdown) */}
          <Section title="Price Per Gram (USD)">
            <Row
              label="24 Karat (Pure)"
              value={`$${data.price_gram_24k.toFixed(4)}`}
              valueColor={metal.color}
            />
            <Row
              label="22 Karat"
              value={`$${data.price_gram_22k.toFixed(4)}`}
            />
            <Row
              label="18 Karat"
              value={`$${data.price_gram_18k.toFixed(4)}`}
            />
          </Section>

          {/* Reference */}
          <Section title="Reference">
            <Row label="Metal Symbol" value={data.metal} />
            <Row label="Currency" value={data.currency} />
            <Row label="Unit" value="Troy Ounce (31.1035 g)" />
          </Section>

          <Text style={styles.disclaimer}>
            Prices are indicative. Not financial advice.
          </Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ffffff0D",
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1A1F2B",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#ffffff11",
  },
  backIcon: { color: "#F0F0F0", fontSize: 18 },
  topMeta: { flex: 1 },
  topTitle: { fontSize: 20, fontWeight: "700" },
  topSymbol: { fontSize: 11, color: "#555", marginTop: 1 },
  refreshSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#1A1F2B",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ffffff11",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  loadingMsg: { marginTop: 14, fontSize: 14 },
  errorEmoji: { fontSize: 40, marginBottom: 12 },
  errorMsg: {
    color: "#FCA5A5",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
  },
  retryBtn: {
    paddingHorizontal: 28,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
  },
  retryText: { fontSize: 15, fontWeight: "600" },
  scroll: { padding: 16, paddingBottom: 50 },
  heroBlock: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
    alignItems: "center",
  },
  refreshingBadge: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  staleWarning: { color: "#FCD34D", fontSize: 11, marginBottom: 8 },
  heroPrice: {
    fontSize: 40,
    fontWeight: "900",
    color: "#F0F0F0",
    letterSpacing: -1,
  },
  heroUnit: { fontSize: 12, color: "#555", marginTop: 4, marginBottom: 10 },
  changePill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 24,
    marginBottom: 10,
  },
  changeVal: { fontSize: 15, fontWeight: "700" },
  livePill: { flexDirection: "row", alignItems: "center", gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#22C55E" },
  liveLabel: {
    fontSize: 11,
    color: "#22C55E",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  section: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 11,
    color: "#555",
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
    marginLeft: 2,
  },
  sectionCard: {
    backgroundColor: "#131920",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ffffff0D",
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#ffffff08",
  },
  rowLabel: { fontSize: 13, color: "#666" },
  rowValue: { fontSize: 13, color: "#D0D0D0", fontWeight: "600" },
  disclaimer: {
    textAlign: "center",
    color: "#333",
    fontSize: 11,
    marginTop: 12,
  },
});
