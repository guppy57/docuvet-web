import Link from "next/link";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";
import YourProfileContent from "@/components/settings/YourProfileContent";

export default function Settings() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="settings" gradientType="regular" />
      <Container>
        <h1 className="text-3xl font-bold pt-10 tracking-tight">Settings</h1>
      </Container>
      <Tabs defaultValue="profile" className="w-full block">
        <div className="border-b-2 border-b-black/10 w-full pt-0">
          <Container>
            <TabsList className="space-x-4 pt-6">
              <TabsTrigger value="profile">Your profile</TabsTrigger>
              <TabsTrigger value="clinic">Clinic</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
          </Container>
        </div>
        <Container>
          <TabsContent value="profile" className="pt-9">
            <YourProfileContent />
          </TabsContent>
          <TabsContent value="clinic">
            <div>Transcript</div>
          </TabsContent>
          <TabsContent value="billing">
            <div>Medical record</div>
          </TabsContent>
        </Container>
      </Tabs>
    </Authenticate>
  );
}
