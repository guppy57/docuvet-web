// Both the new clinic onboarding pathway and the new member pathway
// should be done in this one page.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence, easeInOut } from "framer-motion";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/onboarding/Navbar";
import DotSteps from "@/components/onboarding/DotSteps";
import Container from "@/components/Container";

export default function Onboarding() {
  const [step, setStep] = useState(0);

  return (
    <Authenticate permissions={["DOCUVET_BASE"]}>
      <Navbar gradientStyle="3" />
      <Container className="w-full flex-items-center justify-center">
        <DotSteps steps={3} currentStep={step} />
      </Container>
      <Container className="flex items-center justify-center min-h-[50vh]">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key={0}
              className="w-[75%]"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: 0, opacity: 1, transition: { duration: 0.35, delay: 0.25 } }}
              exit={{ x: 0, opacity: 0, transition: { duration: 0.35 } }}
            >
              <h1 className="text-white">STEP ONE</h1>
              <h1 className="text-white">Hello</h1>
              <h1 className="text-white">Hello</h1>
              <Button className="w-full" onClick={() => setStep(1)}>
                Next
              </Button>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div
              key={1}
              className="w-[75%]"
              initial={{ x: 0, opacity: 0 }}
              animate={{ x: 0, opacity: 1, transition: { duration: 0.35, delay: 0.25 } }}
              exit={{ x: 0, opacity: 0, transition: { duration: 0.35 } }}
            >
              <h1 className="text-white">STEP TWO</h1>
              <h1 className="text-white">Hello</h1>
              <h1 className="text-white">Hello</h1>
              <Button
                className="w-full"
                onClick={() => {
                  setStep(0);
                }}
              >
                Back
              </Button>
              <Button className="w-full" onClick={() => setStep(2)}>
                Go forward
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </Container>
    </Authenticate>
  );
}
