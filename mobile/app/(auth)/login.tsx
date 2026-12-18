import { AuthForm } from "../../src/components/AuthForm";
import { JURY } from "../../src/config";
import { JuryScreen } from "../../src/jury/Jury";
export default function Login() {
  if (JURY) return <JuryScreen welcome />;
  return <AuthForm />;
}
