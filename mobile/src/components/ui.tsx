// Ortak küçük bileşenler. Tasarım değişince sadece burası + theme.ts güncellenir.
import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, radius, spacing } from "../theme";

export function Button({ title, onPress, disabled, variant = "primary" }: {
  title: string; onPress: () => void; disabled?: boolean; variant?: "primary" | "ghost";
}) {
  const ghost = variant === "ghost";
  return (
    <Pressable onPress={onPress} disabled={disabled}
      style={[s.btn, ghost && s.btnGhost, disabled && { opacity: 0.5 }]}>
      <Text style={[s.btnText, ghost && { color: colors.primary }]}>{title}</Text>
    </Pressable>
  );
}

export const Card = ({ children }: { children: React.ReactNode }) => <View style={s.card}>{children}</View>;
export const Input = (p: TextInputProps) => <TextInput placeholderTextColor={colors.muted} style={s.input} {...p} />;
export const Loading = () => <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: spacing.xl }} />;
export const ErrorText = ({ msg }: { msg: string }) => <Text style={{ color: colors.danger, marginVertical: spacing.sm }}>{msg}</Text>;
export const Empty = ({ text }: { text: string }) => <Text style={{ color: colors.muted, textAlign: "center", marginTop: spacing.lg }}>{text}</Text>;

const s = StyleSheet.create({
  btn: { backgroundColor: colors.primary, padding: spacing.md, borderRadius: radius.md, alignItems: "center" },
  btnGhost: { backgroundColor: "transparent" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  input: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, color: colors.text },
});
