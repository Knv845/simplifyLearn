import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { MetalData, MetalMeta } from "../services/metalApi";

interface Props {
  metal: MetalMeta;
  data: MetalData | null;
  loading: boolean;
  error: string | null;
  onPress: () => void;
  onRetry: () => void;
}

function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export default function MetalCard({
  metal,
  data,
  loading,
  error,
  onPress,
  onRetry,
}: Props) {
  const isPositive = data ? data.change_pct >= 0 : true;
  const changeColor = isPositive ? "#22C55E" : "#EF4444";

  const innerContent = (
    <>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.labelRow}>
          <Text style={styles.icon}>{metal.icon}</Text>
          <View>
            <Text style={[styles.metalName, { color: metal.color }]}>
              {metal.label}
            </Text>
            <Text style={styles.symbol}>{metal.symbol} · INR / troy oz</Text>
          </View>
        </View>
        {loading && data ? (
          <ActivityIndicator color={metal.color} size="small" />
        ) : error && data ? (
          <View style={[styles.liveBadge, { backgroundColor: "#FCA5A520" }]}>
            <Text style={[styles.liveText, { color: "#FCA5A5" }]}>OFFLINE</Text>
          </View>
        ) : data ? (
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        ) : null}
      </View>

      {!data && loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={metal.color} size="small" />
          <Text style={[styles.loadingText, { color: metal.color + "AA" }]}>
            Fetching price…
          </Text>
        </View>
      ) : !data && error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity
            style={[styles.retryBtn, { borderColor: metal.color + "66" }]}
            onPress={onRetry}
          >
            <Text style={[styles.retryText, { color: metal.color }]}>
              Retry
            </Text>
          </TouchableOpacity>
        </View>
      ) : data ? (
        <>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{fmt(data.price)}</Text>
            {data.change_pct !== 0 && (
              <View
                style={[
                  styles.changeBadge,
                  { backgroundColor: changeColor + "20" },
                ]}
              >
                <Text style={[styles.changeText, { color: changeColor }]}>
                  {isPositive ? "+" : ""}
                  {data.change_pct.toFixed(2)}%
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.gramPrice}>
            24K /gram · {fmt(data.price_gram_24k)}
          </Text>

          <View style={styles.footer}>
            <Text style={styles.timestamp}>
              {data.time} · {data.date}
            </Text>
            <Text style={[styles.tapHint, { color: metal.color }]}>
              Details →
            </Text>
          </View>
        </>
      ) : null}
    </>
  );

  const cardStyle = [
    styles.card,
    { backgroundColor: metal.bg, borderColor: metal.color + "40" },
  ];

  if (!data) {
    return <View style={cardStyle}>{innerContent}</View>;
  }

  return (
    <TouchableOpacity style={cardStyle} onPress={onPress} activeOpacity={0.75}>
      {innerContent}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 14 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: { fontSize: 26 },
  metalName: { fontSize: 17, fontWeight: "700" },
  symbol: { fontSize: 11, color: "#666", marginTop: 1 },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#22C55E18",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#22C55E" },
  liveText: {
    fontSize: 10,
    color: "#22C55E",
    fontWeight: "700",
    letterSpacing: 1,
  },
  loadingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 20,
  },
  loadingText: { fontSize: 13 },
  errorBox: { paddingVertical: 14, alignItems: "center", gap: 10 },
  errorText: { color: "#FCA5A5", fontSize: 13, textAlign: "center" },
  retryBtn: {
    paddingHorizontal: 22,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: "#ffffff08",
  },
  retryText: { fontSize: 13, fontWeight: "600" },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 3,
  },
  price: {
    fontSize: 26,
    fontWeight: "800",
    color: "#F0F0F0",
    letterSpacing: -0.5,
  },
  changeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  changeText: { fontSize: 13, fontWeight: "700" },
  gramPrice: { fontSize: 12, color: "#666", marginBottom: 12 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  timestamp: { fontSize: 10, color: "#444" },
  tapHint: { fontSize: 12, fontWeight: "600" },
});
