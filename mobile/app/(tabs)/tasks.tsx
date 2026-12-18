import { useState } from "react";
import { View } from "react-native";
import { TaskList, useTasks } from "../../src/components/Tasks";
import { Failure, Heading, Input, Label, Loading, Page, row, Tap } from "../../src/components/ui";
import { colors as c } from "../../src/theme";

export default function Tasks() {
  const { tasks, campus, loading, error } = useTasks();
  const [category, select] = useState("Tümü");
  const [keyword, search] = useState("");
  const categories = ["Tümü", ...new Set(Object.values(campus?.details ?? {}).map((d) => d.category))];
  const filtered = tasks.filter((t) => {
    const info = campus?.details[t.code];
    return (
      (category === "Tümü" || category === info?.category) &&
      [t.title, info?.place]
        .join(" ")
        .toLocaleLowerCase("tr")
        .includes(keyword.trim().toLocaleLowerCase("tr"))
    );
  });
  return (
    <Page narrow>
      <Heading title="Görevler" />
      <Input
        placeholder="Görev veya konum ara"
        value={keyword}
        onChangeText={search}
        clearButtonMode="while-editing"
      />
      {campus && (
        <View style={{ ...row, flexWrap: "wrap", gap: 7 }}>
          {categories.map((cat) => (
            <Tap
              key={cat}
              onPress={() => select(cat)}
              style={{
                borderRadius: 30,
                paddingVertical: 10,
                paddingHorizontal: 14,
                backgroundColor: cat === category ? c.primary : c.card,
              }}
            >
              <Label weight="bold" size={14} color={cat === category ? c.card : c.text}>
                {cat}
              </Label>
            </Tap>
          ))}
        </View>
      )}
      {error ? (
        <Failure error={error} />
      ) : loading ? (
        <Loading />
      ) : (
        <TaskList tasks={filtered} campus={campus} />
      )}
    </Page>
  );
}
