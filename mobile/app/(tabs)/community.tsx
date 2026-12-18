import { useQuery } from "@tanstack/react-query";
import { api } from "../../src/api/endpoints";
import { Board } from "../../src/components/Board";
import { Empty, Failure, Heading, Label, Loading, Page } from "../../src/components/ui";

export default function Community() {
  const campus = useQuery({ queryKey: ["campus"], queryFn: api.campus });
  const board = useQuery({ queryKey: ["leaderboard"], queryFn: api.leaderboard });
  return (
    <Page narrow>
      <Heading title="Topluluk" />
      {campus.data && (
        <>
          <Label weight="heavy" size={21}>
            Dorm Wars
          </Label>
          <Board rows={campus.data.dorms} dorms />
          <Label size={14}>
            Yurdunun haftalık puanı, doğrulanmış kazanımların yurtta kalan öğrenci sayısına bölünmesiyle
            hesaplanır. Fiş harcamaları sıralamayı etkilemez.
          </Label>
        </>
      )}
      <Label weight="heavy" size={21}>
        {api.demo ? "Öğrenci sıralaması" : "Fakülte sıralaması"}
      </Label>
      {board.error ? (
        <Failure error={board.error} />
      ) : board.isPending ? (
        <Loading />
      ) : board.data.length ? (
        <Board rows={board.data} />
      ) : (
        <Empty text="Sıralama henüz oluşmadı." />
      )}
    </Page>
  );
}
