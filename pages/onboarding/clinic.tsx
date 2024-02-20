import { useState } from "react";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";

export default function OnboardingIndex() {
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Clinic details", status: "current" },
    { id: "Step 2", name: "Appt types", status: "upcoming" },
    { id: "Step 4", name: "Team members", status: "upcoming" },
    { id: "Step 5", name: "Free trial 🎉", status: "upcoming" },
  ]);

  return (
    <div>
      <Authenticate permissions={["DOCUVET_BASE"]}>
        <Navbar activeLink="onboarding" gradientType="light" />
        <Container>
          <Steps steps={steps} />
          <h1>Step 1</h1>
          <p>Some content</p>
        </Container>
      </Authenticate>
    </div>
  );
}
