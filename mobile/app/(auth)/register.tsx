import { AuthForm } from "../../src/components/AuthForm";
import { useJury } from "../../src/jury/Jury";
export default function Register() {
  const jury = useJury();
  return <AuthForm register onLogin={jury?.freeLogin} />;
}
