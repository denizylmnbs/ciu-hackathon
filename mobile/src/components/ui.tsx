import IconSet from "@expo/vector-icons/MaterialCommunityIcons";
import { useQueryClient } from "@tanstack/react-query";
import React, { ReactNode, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import { translate, translateNode, useLang } from "../i18n";
import { colors as c, fonts, radius, spacing, tints } from "../theme";

export const useWide = () => useWindowDimensions().width >= 1000;
export const row: ViewStyle = { flexDirection: "row", alignItems: "center", gap: 10 };
export const between: ViewStyle = { ...row, justifyContent: "space-between" };
export const panel: ViewStyle = {
  backgroundColor: c.card,
  borderRadius: radius.lg,
  padding: spacing.md,
  borderWidth: 1,
  borderColor: c.border,
};
export function Card({ children }: { children: ReactNode }) {
  return <View style={{ ...panel, marginBottom: spacing.sm }}>{children}</View>;
}
export function Label({
  children,
  size = 15,
  weight = "regular",
  color = c.text,
  style,
  lines,
  fit,
}: {
  children: ReactNode;
  size?: number;
  weight?: keyof typeof fonts;
  color?: string;
  style?: TextStyle;
  lines?: number;
  fit?: boolean;
}) {
  useLang();
  return (
    <Text
      adjustsFontSizeToFit={fit}
      numberOfLines={lines}
      style={[{ fontFamily: fonts[weight], color, fontSize: size }, style]}
    >
      {translateNode(children)}
    </Text>
  );
}
export function Icon({
  name,
  size = 22,
  color = c.primary,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  return <IconSet name={name as keyof typeof IconSet.glyphMap} size={size} color={color} />;
}
export function Tile({
  name,
  tint = "green",
  image,
}: {
  name: string;
  tint?: string;
  image?: ImageSourcePropType;
}) {
  const [backgroundColor, color] = tints[tint] ?? tints.green;
  return (
    <View
      style={{
        width: 48,
        height: 48,
        backgroundColor,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {image ? (
        <Image source={image} accessible={false} resizeMode="contain" style={{ width: 36, height: 36 }} />
      ) : (
        <Icon name={name} size={26} color={color} />
      )}
    </View>
  );
}
export function Tap({
  children,
  onPress,
  style,
  disabled,
  label,
}: {
  children: ReactNode;
  onPress: () => void;
  style?: ViewStyle;
  disabled?: boolean;
  label?: string;
}) {
  useLang();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={translate(label)}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [style, { opacity: disabled ? 0.55 : pressed ? 0.7 : 1 }]}
    >
      {children}
    </Pressable>
  );
}
type PageRef = React.ComponentRef<typeof ScrollView>;
const PageScroll = React.createContext<React.RefObject<PageRef | null> | null>(null);

export function Coach({ hint, children }: { hint?: string; children: ReactNode }) {
  const page = React.useContext(PageScroll);
  const target = React.useRef<React.ComponentRef<typeof View>>(null);
  React.useEffect(() => {
    if (!hint || !page?.current) return;
    const timer = setTimeout(() => {
      const scroll = page.current;
      if (!scroll || !target.current) return;
      const element = target.current as typeof target.current & { scrollIntoView?: (options: {block: string}) => void };
      if (element.scrollIntoView) element.scrollIntoView({ block: "nearest" });
      else {
        const inner = scroll.getInnerViewRef();
        if (inner) element.measureLayout(inner, (_x, y) => {
          scroll.scrollTo({ y: Math.max(0, y - 160), animated: true });
        });
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [hint, page]);
  if (!hint) return <>{children}</>;
  return <View ref={target} collapsable={false} style={{ borderWidth: 2, borderColor: "#edaa28", backgroundColor: "#fff6d9", borderRadius: 19, padding: 6, gap: 6 }}>
    <View style={{ ...row, gap: 6, paddingHorizontal: 4, paddingVertical: 3 }}>
      <Icon name="arrow-down-circle" color={c.warn} size={21} />
      <Label size={14} weight="heavy" color={c.warn} style={{ flex: 1 }}>{hint}</Label>
    </View>
    {children}
  </View>;
}
export function Button({
  hint,
  title,
  onPress,
  disabled,
  variant = "primary",
  icon,
}: {
  title: string;
  hint?: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "primary" | "ghost";
  icon?: string;
}) {
  const ghost = variant === "ghost";
  const color = ghost ? c.primary : c.card;
  return (
    <Coach hint={hint}>
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={{
        ...row,
        justifyContent: "center",
        backgroundColor: ghost ? c.pale : c.primary,
        borderRadius: radius.md,
        padding: 14,
        minHeight: 52,
      }}
    >
      {icon && <Icon name={icon} color={color} />}
      <Label weight="heavy" size={16} color={color} style={{ flexShrink: 1 }}>
        {title}
      </Label>
    </Tap>
    </Coach>
  );
}
export function Action({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Tap onPress={onPress} style={{ ...row, gap: 2, paddingVertical: 8, minHeight: 44 }}>
      <Label color={c.primary} weight="heavy" size={14}>
        {title}
      </Label>
      <Icon name="chevron-right" size={18} />
    </Tap>
  );
}
export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  const scroll = React.useRef<PageRef>(null);
  const wide = useWide();
  const qc = useQueryClient();
  const [refresh, setRefresh] = useState(false);
  return (
    <PageScroll.Provider value={scroll}>
    <ScrollView ref={scroll}
      style={{ flex: 1, backgroundColor: c.bg }}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refresh}
          onRefresh={async () => {
            setRefresh(true);
            await qc.invalidateQueries();
            setRefresh(false);
          }}
        />
      }
      contentContainerStyle={{
        width: "100%",
        maxWidth: narrow ? 740 : wide ? 1192 : 690,
        alignSelf: "center",
        paddingHorizontal: wide ? 36 : 18,
        paddingTop: wide ? 30 : 18,
        paddingBottom: 36,
        gap: wide ? 24 : 16,
      }}
    >
      {children}
    </ScrollView>
    </PageScroll.Provider>
  );
}
export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  const wide = useWide();
  const compact = useWindowDimensions().width < 360;
  return (
    <View style={between}>
      <Label
        size={wide ? 32 : compact ? 21 : 25}
        lines={2}
        style={{ letterSpacing: -0.8, flexShrink: 1, minWidth: 0 }}
        weight="black"
      >
        {title}
      </Label>
      {children}
    </View>
  );
}
export function Sheet({
  title,
  close,
  back,
  children,
  scrollRef,
}: {
  back?: { label: string; onPress: () => void };
  scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>;
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Modal transparent animationType="fade" onRequestClose={back?.onPress ?? close}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
          backgroundColor: "#102e2677",
        }}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={close} />
        <View style={{ ...panel, width: "100%", maxWidth: 450, maxHeight: "90%", padding: 22 }}>
          <ScrollView key={back ? "detail" : "main"} ref={scrollRef} contentContainerStyle={{ gap: 16 }}>
            <View style={between}>
              {back && (
                <Tap label={back.label} onPress={back.onPress} style={{ padding: 11 }}>
                  <Icon name="arrow-left" />
                </Tap>
              )}
              <Label weight="heavy" size={back ? 18 : 22} style={{ flex: 1, textAlign: back ? "center" : "left" }}>
                {title}
              </Label>
              <Tap label="Kapat" onPress={close} style={{ padding: 11 }}>
                <Icon name="close" color={c.muted} />
              </Tap>
            </View>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
export const Input = (p: TextInputProps) => <TranslatedInput {...p} />;
function TranslatedInput(p: TextInputProps) {
  useLang();
  return <TextInput
    placeholderTextColor={c.muted}
    style={{
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: 15,
      minHeight: 52,
      color: c.text,
      fontSize: 16,
      fontFamily: fonts.regular,
    }}
    {...p}
    placeholder={translate(p.placeholder)}
    accessibilityLabel={translate(p.accessibilityLabel ?? p.placeholder)}
  />;
}
export const Loading = () => <ActivityIndicator color={c.primary} size="large" style={{ marginTop: 40 }} />;
export const ErrorText = ({ msg }: { msg: string }) => <Label color={c.danger}>{msg}</Label>;
export const Empty = ({ text }: { text: string }) => (
  <Label color={c.muted} style={{ padding: 16, textAlign: "center" }}>
    {text}
  </Label>
);
export function Failure({ error }: { error: Error }) {
  const qc = useQueryClient();
  return (
    <View style={{ ...panel, gap: 16, margin: 16 }}>
      <ErrorText msg={error.message} />
      <Button title="Tekrar dene" onPress={() => qc.invalidateQueries()} />
    </View>
  );
}

const notices = {
  ok: [c.primary, c.pale, "check-circle"],
  warn: [c.warn, c.warnBg, "alert-outline"],
  info: [c.info, c.infoBg, "information-outline"],
  used: [c.used, c.usedBg, "check-circle-outline"],
  err: [c.danger, c.dangerBg, "alert-circle-outline"],
};
export function StatusBanner({
  kind,
  title,
  text,
}: {
  kind: keyof typeof notices;
  title: string;
  text?: string;
}) {
  const [ink, backgroundColor, icon] = notices[kind];
  return (
    <View accessibilityRole="alert" style={{ ...row, backgroundColor, borderRadius: radius.md, padding: 14 }}>
      <Icon name={icon} color={ink} />
      <View style={{ flex: 1, gap: 3 }}>
        <Label weight="heavy" color={ink}>
          {title}
        </Label>
        {!!text && (
          <Label size={13} color={ink}>
            {text}
          </Label>
        )}
      </View>
    </View>
  );
}
export function Skeleton() {
  return (
    <View accessibilityLabel={translate("Yükleniyor")} style={{ gap: 12, padding: 12 }}>
      <View style={{ backgroundColor: c.usedBg, height: 36, borderRadius: 12 }} />
      <View style={{ backgroundColor: c.usedBg, height: 36, borderRadius: 12 }} />
      <View style={{ backgroundColor: c.usedBg, height: 36, borderRadius: 12 }} />
    </View>
  );
}
