import { AccessGate } from "../../src/components/AccessGate";
import { Scanner } from "../../src/components/Scanner";

export default function Scan() {
  return (
    <AccessGate role="student">
      <Scanner />
    </AccessGate>
  );
}
