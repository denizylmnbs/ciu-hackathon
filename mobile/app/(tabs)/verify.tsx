import { AccessGate } from "../../src/components/AccessGate";
import { Scanner } from "../../src/components/Scanner";

export default function Verify() {
  return (
    <AccessGate role="staff">
      <Scanner staff />
    </AccessGate>
  );
}
