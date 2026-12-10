import { memo, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { useTranslation } from "../../hooks/useTranslation";
import { DEFAULT_LESSON_COLOR, radii, spacing } from "../../Styles/theme";

const WHEEL_SIZE = 200;
const RADIUS = WHEEL_SIZE / 2;
const RINGS = 14;
const SLIDER_HEIGHT = 28;
const SLIDER_SEGMENTS = 24;

// ---------- color helpers ----------

function hsvToHex(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function hexToHsv(hex) {
  const clean = /^#[0-9a-fA-F]{6}$/.test(hex ?? "") ? hex : DEFAULT_LESSON_COLOR;
  const r = parseInt(clean.slice(1, 3), 16) / 255;
  const g = parseInt(clean.slice(3, 5), 16) / 255;
  const b = parseInt(clean.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;

  return { h, s: max === 0 ? 0 : d / max, v: max };
}

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

// ---------- wheel cells (built once) ----------
// The wheel is drawn as concentric rings of small rotated rectangles, so no
// extra native dependency (svg, canvas, gradients) is needed.

function buildWheelCells() {
  const cells = [];
  const ringThickness = RADIUS / RINGS;

  for (let k = 0; k < RINGS; k++) {
    const r = (k + 0.5) * ringThickness;
    const count = Math.max(6, Math.round((2 * Math.PI * r) / ringThickness));
    const step = 360 / count;
    const arc = (2 * Math.PI * r) / count;
    const saturation = r / RADIUS;

    for (let i = 0; i < count; i++) {
      const angle = i * step;
      const rad = (angle * Math.PI) / 180;
      const w = ringThickness + 1.5; // radial size (+ overlap to avoid gaps)
      const h = arc + 1.5; // tangential size

      cells.push({
        key: `${k}-${i}`,
        style: {
          position: "absolute",
          width: w,
          height: h,
          left: RADIUS + r * Math.cos(rad) - w / 2,
          top: RADIUS + r * Math.sin(rad) - h / 2,
          backgroundColor: hsvToHex(angle, saturation, 1),
          transform: [{ rotate: `${angle}deg` }],
        },
      });
    }
  }

  return cells;
}

const WHEEL_CELLS = buildWheelCells();

const WheelCells = memo(function WheelCells() {
  return WHEEL_CELLS.map((cell) => <View key={cell.key} style={cell.style} />);
});

// ---------- component ----------

export default function ColorPicker({ value, onChange }) {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const lastEmitted = useRef((value ?? DEFAULT_LESSON_COLOR).toUpperCase());

  // Sync when the parent changes the value from outside (e.g. another lesson is selected)
  useEffect(() => {
    const incoming = (value ?? DEFAULT_LESSON_COLOR).toUpperCase();
    if (incoming !== lastEmitted.current) {
      lastEmitted.current = incoming;
      setHsv(hexToHsv(incoming));
    }
  }, [value]);

  const emit = (next) => {
    const hex = hsvToHex(next.h, next.s, next.v);
    lastEmitted.current = hex;
    setHsv(next);
    onChange(hex);
  };

  const pickFromWheel = (e) => {
    const { locationX, locationY } = e.nativeEvent;
    const dx = locationX - RADIUS;
    const dy = locationY - RADIUS;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), RADIUS);

    let h = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (h < 0) h += 360;

    emit({ h, s: distance / RADIUS, v: hsv.v === 0 ? 1 : hsv.v });
  };

  const pickBrightness = (e) => {
    const v = clamp(e.nativeEvent.locationX / WHEEL_SIZE, 0, 1);
    emit({ ...hsv, v });
  };

  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);

  const markerAngle = (hsv.h * Math.PI) / 180;
  const markerX = RADIUS + hsv.s * RADIUS * Math.cos(markerAngle);
  const markerY = RADIUS + hsv.s * RADIUS * Math.sin(markerAngle);

  // Responder props shared by the wheel and the slider. The touch must not be
  // stolen by the parent ScrollView while dragging.
  const touchProps = (handler) => ({
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: handler,
    onResponderMove: handler,
  });

  return (
    <View style={styles.container}>
      {/* Hue / saturation wheel */}
      <View style={styles.wheel} {...touchProps(pickFromWheel)}>
        <View style={styles.noTouch}>
          <WheelCells />
        </View>
        <View
          style={[
            styles.marker,
            {
              left: markerX - 11,
              top: markerY - 11,
              backgroundColor: currentHex,
            },
          ]}
        />
      </View>

      {/* Brightness slider */}
      <View style={styles.slider} {...touchProps(pickBrightness)}>
        <View style={[styles.sliderTrack, styles.noTouch]}>
          {Array.from({ length: SLIDER_SEGMENTS }, (_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                backgroundColor: hsvToHex(
                  hsv.h,
                  hsv.s,
                  i / (SLIDER_SEGMENTS - 1),
                ),
              }}
            />
          ))}
        </View>
        <View
          style={[
            styles.sliderThumb,
            { left: clamp(hsv.v * WHEEL_SIZE - 4, 0, WHEEL_SIZE - 8) },
          ]}
        />
      </View>

      {/* Preview + reset */}
      <View style={styles.previewRow}>
        <View style={[styles.preview, { backgroundColor: currentHex }]} />
        <Text style={[styles.hex, { color: colors.text }]}>{currentHex}</Text>
        <TouchableOpacity
          style={[styles.resetButton, { backgroundColor: colors.surfaceMuted }]}
          onPress={() => emit(hexToHsv(DEFAULT_LESSON_COLOR))}
        >
          <Text style={[styles.resetText, { color: colors.textMuted }]}>
            {t("scheduleManagement.defaultColor")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: spacing.sm,
  },
  noTouch: {
    pointerEvents: "none",
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: RADIUS,
    overflow: "hidden",
  },
  marker: {
    position: "absolute",
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: "#FFFFFF",
    pointerEvents: "none",
  },
  slider: {
    width: WHEEL_SIZE,
    height: SLIDER_HEIGHT,
    marginTop: spacing.lg,
    justifyContent: "center",
  },
  sliderTrack: {
    flexDirection: "row",
    height: SLIDER_HEIGHT,
    borderRadius: radii.sm,
    overflow: "hidden",
  },
  sliderThumb: {
    position: "absolute",
    top: -3,
    width: 8,
    height: SLIDER_HEIGHT + 6,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#000000",
    pointerEvents: "none",
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  preview: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },
  hex: {
    fontSize: 15,
    fontWeight: "bold",
  },
  resetButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
  },
  resetText: {
    fontSize: 13,
    fontWeight: "bold",
  },
});
